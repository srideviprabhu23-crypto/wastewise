import { GoogleGenAI } from '@google/genai';
import { Campaign } from '../../src/types.js';
import { store } from '../db/store.js';

export interface CampaignGenerationRequest {
  neighborhood: string;
  wasteIssue?: string;
  targetAudience?: string;
}

export async function processCampaignGeneration(req: CampaignGenerationRequest): Promise<Campaign> {
  const startTime = Date.now();
  const neighborhood = req.neighborhood || 'RS Puram';

  // Find analytics data for neighborhood
  const nhHistory = store.wasteHistory.filter(w => w.neighborhood === neighborhood);
  let plasticAvg = 25;
  let organicAvg = 40;
  if (nhHistory.length > 0) {
    plasticAvg = Math.round(nhHistory.reduce((acc, h) => acc + h.breakdown.plastic, 0) / nhHistory.length);
    organicAvg = Math.round(nhHistory.reduce((acc, h) => acc + h.breakdown.organic, 0) / nhHistory.length);
  }

  const wasteIssue = req.wasteIssue || (plasticAvg > 50 ? `High Plastic Contamination (${plasticAvg}% plastic waste)` : organicAvg > 50 ? `High Organic Wet Waste (${organicAvg}% organic waste)` : `Source Segregation Deficiency in ${neighborhood}`);

  let titleEn = `${neighborhood} Clean Source Segregation Drive`;
  let titleTa = `${neighborhood} கழிவுப் பிரித்தெடுத்தல் விழிப்புணர்வு பிரச்சாரம்`;
  let explanationEn = `Data analysis shows high unsegregated waste in ${neighborhood}. Source separation reduces landfill dumping by 40%.`;
  let explanationTa = `${neighborhood} பகுதியில் கழிவுகள் சரியாக பிரிக்கப்படாததால் நிலத்தில் கொட்டப்படும் கழிவுகள் அதிகரிக்கின்றன. கழிவுகளை பிரித்து வழங்குவது அவசியம்.`;
  let citizenActionEn = `Separate wet organic waste from dry recyclables into blue and green household bins daily.`;
  let citizenActionTa = `வீடுகளில் மக்கக்கூடிய பச்சைத் தொட்டியையும், மக்காத நீலத் தொட்டியையும் தனித்தனியாகப் பயன்படுத்துங்கள்.`;
  let posterCopyEn = `Sort Waste at Home! Keep ${neighborhood} Green & Clean.`;
  let posterCopyTa = `வீட்டிலேயே கழிவுகளை பிரியுங்கள்! ${neighborhood} பகுதியை தூய்மையாக வையுங்கள்.`;
  let socialMediaEn = `Join the ${neighborhood} WasteWise movement! Sort your household waste today. #CleanCoimbatore #WasteWise`;
  let socialMediaTa = `${neighborhood} WasteWise தூய்மை இயக்கத்தில் இணையுங்கள்! உங்கள் வீட்டு கழிவுகளை இன்றே பிரியுங்கள். #WasteWise`;
  let targetGroup = req.targetAudience || 'Households, Apartment Associations & Retail Stores';
  let duration = '14 Days';
  let expectedImpact = '28% increase in source segregation rate';

  // If Gemini API is available, generate custom bilingual campaign content
  if (process.env.GEMINI_API_KEY) {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `You are the Civic Campaign Agent for WasteWise municipal platform.
Generate a hyper-local recycling campaign in English and Tamil for neighborhood: "${neighborhood}".
Waste Analysis Context: "${wasteIssue}".

Return JSON format strictly:
{
  "titleEn": "short catchy title in English",
  "titleTa": "short catchy title in Tamil",
  "explanationEn": "1-2 sentences in English explaining the issue based on data",
  "explanationTa": "1-2 sentences in Tamil explaining the issue based on data",
  "citizenActionEn": "clear 1-sentence action for residents in English",
  "citizenActionTa": "clear 1-sentence action for residents in Tamil",
  "posterCopyEn": "bold poster headline in English",
  "posterCopyTa": "bold poster headline in Tamil",
  "socialMediaEn": "engaging social media post with hashtags in English",
  "socialMediaTa": "engaging social media post with hashtags in Tamil",
  "targetGroup": "specific target demographic",
  "duration": "e.g. 14 Days",
  "expectedImpact": "measurable outcome e.g. 35% reduction in plastic contamination"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      const text = response.text || '';
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        titleEn = parsed.titleEn || titleEn;
        titleTa = parsed.titleTa || titleTa;
        explanationEn = parsed.explanationEn || explanationEn;
        explanationTa = parsed.explanationTa || explanationTa;
        citizenActionEn = parsed.citizenActionEn || citizenActionEn;
        citizenActionTa = parsed.citizenActionTa || citizenActionTa;
        posterCopyEn = parsed.posterCopyEn || posterCopyEn;
        posterCopyTa = parsed.posterCopyTa || posterCopyTa;
        socialMediaEn = parsed.socialMediaEn || socialMediaEn;
        socialMediaTa = parsed.socialMediaTa || socialMediaTa;
        targetGroup = parsed.targetGroup || targetGroup;
        duration = parsed.duration || duration;
        expectedImpact = parsed.expectedImpact || expectedImpact;
      }
    } catch (e) {
      console.warn('[CampaignAgent] Gemini campaign generation fallback:', e);
    }
  }

  const campaignId = `CAMP-${Date.now().toString().slice(-4)}`;

  const newCampaign: Campaign = {
    id: campaignId,
    neighborhood,
    wasteIssue,
    titleEn,
    titleTa,
    explanationEn,
    explanationTa,
    citizenActionEn,
    citizenActionTa,
    posterCopyEn,
    posterCopyTa,
    socialMediaEn,
    socialMediaTa,
    targetGroup,
    duration,
    expectedImpact,
    status: 'APPROVED',
    createdAt: new Date().toISOString()
  };

  store.campaigns.unshift(newCampaign);

  const latencyMs = Date.now() - startTime;

  // Log Agent Event
  store.agentEvents.unshift({
    id: `EVT-${Date.now().toString().slice(-6)}`,
    agentName: 'Civic Campaign Agent',
    eventType: 'CAMPAIGN_CREATED',
    inputSummary: `Generated campaign for ${neighborhood} (${wasteIssue})`,
    outputSummary: `Created bilingual campaign: "${titleEn}" / "${titleTa}"`,
    toolUsed: 'generateCampaign',
    reasoning: `Campaign crafted specifically for ${neighborhood}'s waste composition profile with Tamil & English poster copy.`,
    latencyMs,
    timestamp: new Date().toISOString(),
    status: 'SUCCESS'
  });

  store.saveToDisk();

  return newCampaign;
}

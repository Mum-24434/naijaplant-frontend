// Shared plant type — single source of truth for the plant shape
// used by PlantCard, the identify flow, and the plant library page.
export interface PlantData {
  id: string;
  name: string;
  botanicalName: string;
  description: string;
  uses: string[];
  traditionalUses: string[];
  family: string;
  precautions: string;
  region: string[];
  imageUrl?: string;
  yorubaName?: string;
  hausaName?: string;
  igboName?: string;
  partsUsed?: string[];
  preparationMethods?: string[];
}

// Lighter-weight shape for list/grid views (e.g. the plant library page)
// where the full detail fields (uses, precautions, etc.) aren't needed yet.
export type PlantSummary = Pick<
  PlantData,
  | 'id'
  | 'name'
  | 'botanicalName'
  | 'family'
  | 'imageUrl'
  | 'yorubaName'
  | 'hausaName'
  | 'igboName'
  | 'description'
>;

// Shape returned by POST /api/predict — shared between ImageUploader
// (which makes the request) and IdentifyClient (which renders the result).
export interface PredictionResult {
  identified: boolean;
  message?: string;
  uploadId: string;
  confidence?: number;
  confidencePercent?: number;
  plant?: PlantData;
  imageUrl?: string;
}

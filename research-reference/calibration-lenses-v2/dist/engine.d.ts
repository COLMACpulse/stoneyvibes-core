export declare const dimensions: readonly ["aromaPreference", "bodyComfort", "mentalClarity", "calm", "creativeSatisfaction", "overallComfort"];
export type Dimension = typeof dimensions[number];
export type Values = Partial<Record<Dimension, number>>;
export type Profile = {
    id: string;
    name: string;
    targets: Values;
    weights: Values;
};
export type Observation = {
    id: string;
    sampleId: string;
    values: Values;
    adverse: string[] | null;
};
export declare function evaluate(p: Profile, rows: Observation[]): {
    profileId: string;
    sampleId: string;
    affinity: number | null;
    coverage: number;
    consistency: number | null;
    repeatCoverage: number;
    observations: number;
    adverse: {
        observationId: string;
        message: string;
    }[];
    adverseUnknown: number;
    details: {
        dimension: "aromaPreference" | "bodyComfort" | "mentalClarity" | "calm" | "creativeSatisfaction" | "overallComfort";
        target: number;
        observed: number;
        affinity: number | null;
        mean: number | null;
        sd: number | null;
    }[];
};

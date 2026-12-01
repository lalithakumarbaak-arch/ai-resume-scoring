declare module 'ml-random-forest' {
  export interface RandomForestClassifierOptions {
    seed?: number;
    maxFeatures?: number;
    replacement?: boolean;
    nEstimators?: number;
    treeOptions?: Record<string, unknown>;
    useSampleBagging?: boolean;
  }

  export class RandomForestClassifier {
    constructor(options?: RandomForestClassifierOptions);
    train(trainingSet: number[][], trainingValues: number[]): void;
    predict(toPredict: number[][]): number[];
    predictProbability?(toPredict: number[][], value: number): number[];
    estimators?: Array<{
      predict(toPredict: number[][]): number[];
    }>;
  }
}

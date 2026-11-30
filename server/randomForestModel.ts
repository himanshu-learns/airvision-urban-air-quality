import { REQUIRED_SENSOR_FEATURES, type ValidatedSensorReadings } from './validation.ts';

/**
 * Recursive decision tree node schema compatible with exported
 * JavaScript/JSON Random Forest regression models.
 */
export interface TreeLeafNode {
  value: number;
}

export interface TreeSplitNode {
  featureIndex: number;
  threshold: number;
  left: DecisionTreeNode;
  right: DecisionTreeNode;
}

export type DecisionTreeNode = TreeLeafNode | TreeSplitNode;

/**
 * Scikit-learn flat-array exported decision tree representation
 * (children_left, children_right, feature, threshold, value).
 */
export interface FlatSklearnTree {
  children_left: number[];
  children_right: number[];
  feature: number[];
  threshold: number[];
  value: number[];
}

export interface StandardScalerParams {
  mean: number[];
  scale: number[];
}

export interface RandomForestArtifact {
  model_type: 'random_forest_regressor';
  model_name: string;
  model_version: string;
  feature_order: string[];
  scaler?: StandardScalerParams;
  trees: Array<DecisionTreeNode | FlatSklearnTree>;
}

function isFlatTree(tree: DecisionTreeNode | FlatSklearnTree): tree is FlatSklearnTree {
  return (
    typeof tree === 'object' &&
    tree !== null &&
    'children_left' in tree &&
    'children_right' in tree &&
    'feature' in tree &&
    'threshold' in tree &&
    'value' in tree
  );
}

function evaluateRecursiveTree(node: DecisionTreeNode, vector: number[]): number {
  let current: DecisionTreeNode = node;
  let guard = 0;
  while ('featureIndex' in current) {
    if (++guard > 256) {
      throw new Error('Decision tree exceeded maximum depth safety limit.');
    }
    const featureVal = vector[current.featureIndex];
    if (typeof featureVal !== 'number' || !Number.isFinite(featureVal)) {
      throw new Error(`Invalid feature index ${current.featureIndex} in tree node.`);
    }
    current = featureVal <= current.threshold ? current.left : current.right;
  }
  return current.value;
}

function evaluateFlatTree(tree: FlatSklearnTree, vector: number[]): number {
  let nodeIdx = 0;
  let guard = 0;
  while (tree.children_left[nodeIdx] !== -1 && tree.children_right[nodeIdx] !== -1) {
    if (++guard > 256) {
      throw new Error('Decision tree exceeded maximum depth safety limit.');
    }
    const featIdx = tree.feature[nodeIdx];
    const threshold = tree.threshold[nodeIdx];
    const featureVal = vector[featIdx];
    if (typeof featureVal !== 'number' || !Number.isFinite(featureVal)) {
      throw new Error(`Invalid feature index ${featIdx} in flat tree node.`);
    }
    nodeIdx =
      featureVal <= threshold ? tree.children_left[nodeIdx] : tree.children_right[nodeIdx];
  }
  const leafVal = tree.value[nodeIdx];
  if (typeof leafVal !== 'number' || !Number.isFinite(leafVal)) {
    throw new Error(`Invalid leaf output at tree node ${nodeIdx}.`);
  }
  return leafVal;
}

export function isValidRandomForestArtifact(data: unknown): data is RandomForestArtifact {
  if (typeof data !== 'object' || data === null) return false;
  const candidate = data as Partial<RandomForestArtifact>;
  if (candidate.model_type !== 'random_forest_regressor') return false;
  if (typeof candidate.model_name !== 'string' || !candidate.model_name.trim()) return false;
  if (!Array.isArray(candidate.feature_order) || candidate.feature_order.length !== 8) {
    return false;
  }
  const matchesFeatures = REQUIRED_SENSOR_FEATURES.every(
    (name, idx) => candidate.feature_order?.[idx] === name,
  );
  if (!matchesFeatures) return false;
  if (!Array.isArray(candidate.trees) || candidate.trees.length === 0) return false;
  return true;
}

/**
 * Executes deterministic server-side Random Forest regression inference
 * across all loaded ensemble trees for the validated 8-feature vector.
 */
export function predictWithRandomForest(
  artifact: RandomForestArtifact,
  readings: ValidatedSensorReadings,
): number {
  let vector = REQUIRED_SENSOR_FEATURES.map((feature) => readings[feature]);

  if (artifact.scaler) {
    const { mean, scale } = artifact.scaler;
    if (mean.length !== vector.length || scale.length !== vector.length) {
      throw new Error('Scaler parameter length does not match 8 required features.');
    }
    vector = vector.map((val, idx) => (val - mean[idx]) / (scale[idx] === 0 ? 1 : scale[idx]));
  }

  let sum = 0;
  for (const tree of artifact.trees) {
    sum += isFlatTree(tree)
      ? evaluateFlatTree(tree, vector)
      : evaluateRecursiveTree(tree, vector);
  }

  const prediction = sum / artifact.trees.length;
  if (!Number.isFinite(prediction)) {
    throw new Error('Model inference produced a non-finite value.');
  }

  return Number(prediction.toFixed(4));
}

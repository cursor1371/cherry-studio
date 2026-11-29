import type { Model } from '@renderer/types'
import { getLowerBaseModelName } from '@renderer/utils/naming'

export const OPENAI_NO_SUPPORT_DEV_ROLE_MODELS = ['o1-preview', 'o1-mini']

// Excludes known image models from isOpenAIModel.
export function isOpenAILLMModel(model?: Model): boolean {
  if (!model) {
    return false
  }
  const modelId = getLowerBaseModelName(model.id)

  if (modelId.includes('gpt-4o-image')) {
    return false
  }
  return isOpenAIModel(model)
}

// TODO: only covers GPT and reasoning (o-series) models.
// Non-chat models (dall-e, whisper, tts, text-embedding-*) are not detected.
export function isOpenAIModel(model: Model): boolean {
  if (!model) {
    return false
  }
  const modelId = getLowerBaseModelName(model.id)

  return /\bgpt\b/.test(modelId) || isOpenAIReasoningModel(model)
}

export const isGPT5ProModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return modelId.includes('gpt-5-pro')
}

export const isGPT52ProModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return modelId.includes('gpt-5.2-pro')
}

export const isGPT51CodexMaxModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return modelId.includes('gpt-5.1-codex-max')
}

export const isOpenAIOpenWeightModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return modelId.includes('gpt-oss')
}

/**
 * Checks if a model belongs to the GPT-5 base series (e.g. gpt-5, gpt-5-pro).
 * Uses negative lookahead to exclude sub-versions like gpt-5.1, gpt-5.2, etc.
 */
export const isGPT5SeriesModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return /gpt-5(?!\.\d)/.test(modelId)
}

export const isGPT5SeriesReasoningModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return isGPT5SeriesModel(model) && !modelId.includes('chat')
}

export const isGPT51SeriesModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return modelId.includes('gpt-5.1')
}

export const isGPT52SeriesModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return modelId.includes('gpt-5.2')
}

export const isGPT56SeriesModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return /\bgpt-5\.(?:[6-9]|\d{2,})(?:[.-]|$)/.test(modelId)
}

export const isGPT6FamilyModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return /\bgpt-(?:[6-9]|\d{2,})(?:[.-]|$)/.test(modelId)
}

/**
 * Checks if a model belongs to the GPT-5 or newer GPT reasoning family (gpt-5.x, gpt-6.x, etc.).
 */
export const isGPT5FamilyModel = (model: Model) => {
  const modelId = getLowerBaseModelName(model.id)
  return modelId.includes('gpt-5') || isGPT6FamilyModel(model)
}

export const isSupportVerbosityModel = isGPT5FamilyModel

/**
 * Determines if a model supports the "none" reasoning effort parameter.
 *
 * This applies to GPT-5.x sub-version models (non-chat, non-pro variants).
 * GPT-6+ models require at least "low" and reject "none" with HTTP 400.
 * Codex variants are supported from GPT-5.3 onwards; GPT-5.1/5.2 codex models are excluded.
 */
export function isSupportNoneReasoningEffortModel(model: Model): boolean {
  if (isGPT6FamilyModel(model)) {
    return false
  }
  const modelId = getLowerBaseModelName(model.id)
  const isCodex = modelId.includes('codex')
  const isOldCodex = isCodex && (isGPT51SeriesModel(model) || isGPT52SeriesModel(model))
  return (
    isGPT5FamilyModel(model) &&
    !isGPT5SeriesModel(model) &&
    !modelId.includes('chat') &&
    !modelId.includes('pro') &&
    !isOldCodex
  )
}

export function isOpenAIChatCompletionOnlyModel(model?: Model): boolean {
  if (!model) {
    return false
  }

  const modelId = getLowerBaseModelName(model.id)
  return (
    modelId.includes('gpt-4o-search-preview') ||
    modelId.includes('gpt-4o-mini-search-preview') ||
    modelId.includes('o1-mini') ||
    modelId.includes('o1-preview')
  )
}

export function isOpenAIReasoningModel(model: Model): boolean {
  const modelId = getLowerBaseModelName(model.id, '/')
  return isSupportedReasoningEffortOpenAIModel(model) || modelId.includes('o1')
}

export function isSupportedReasoningEffortOpenAIModel(model: Model): boolean {
  const modelId = getLowerBaseModelName(model.id)
  return (
    (modelId.includes('o1') && !(modelId.includes('o1-preview') || modelId.includes('o1-mini'))) ||
    modelId.includes('o3') ||
    modelId.includes('o4') ||
    /(?:^|\/)o(?:[5-9]|\d{2,})(?:-[\w.-]+)?$/.test(modelId) ||
    modelId.includes('gpt-oss') ||
    (isGPT5FamilyModel(model) && !modelId.includes('chat'))
  )
}

const OPENAI_DEEP_RESEARCH_MODEL_REGEX = /deep[-_]?research/

export function isOpenAIDeepResearchModel(model?: Model): boolean {
  if (!model) {
    return false
  }

  const providerId = model.provider
  if (providerId !== 'openai' && providerId !== 'openai-chat') {
    return false
  }

  const modelId = getLowerBaseModelName(model.id, '/')
  return OPENAI_DEEP_RESEARCH_MODEL_REGEX.test(modelId)
}

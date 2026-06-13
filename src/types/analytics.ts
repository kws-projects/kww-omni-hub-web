/**
 * Typed GA4 event definitions.
 *
 * @see https://developers.google.com/analytics/devguides/collection/ga4/reference/events
 */

export type PageViewEvent = {
  name: 'page_view'
  params: { page_path: string; page_title?: string }
}

export type ThemeChangeEvent = {
  name: 'theme_change'
  params: { theme: string }
}

export type LanguageChangeEvent = {
  name: 'language_change'
  params: { language: string; previous_language?: string }
}

export type ToolUsedEvent = {
  name: 'tool_used'
  params: { tool_name: string; action?: string }
}

export type FileImportEvent = {
  name: 'file_import'
  params: { file_type: string; file_size_kb?: number }
}

export type FileExportEvent = {
  name: 'file_export'
  params: { export_format: string }
}

export type CustomEvent = {
  name: string
  params?: Record<string, string | number | boolean>
}

export type AnalyticsEvent =
  | PageViewEvent
  | ThemeChangeEvent
  | LanguageChangeEvent
  | ToolUsedEvent
  | FileImportEvent
  | FileExportEvent
  | CustomEvent

export type UserProperties = Record<string, string | number | boolean>

export type ConsentSettings = {
  analytics_storage?: 'granted' | 'denied'
  ad_storage?: 'granted' | 'denied'
  ad_user_data?: 'granted' | 'denied'
  ad_personalization?: 'granted' | 'denied'
}

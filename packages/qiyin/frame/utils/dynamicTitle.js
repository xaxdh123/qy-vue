/**
 * 动态修改标题
 */
export function useDynamicTitle(deps) {
  const settingsStore = deps.useSettingsStore()
  if (settingsStore.dynamicTitle) {
    document.title = settingsStore.title + ' - ' + deps.defaultSettings.title
  } else {
    document.title = deps.defaultSettings.title
  }
}

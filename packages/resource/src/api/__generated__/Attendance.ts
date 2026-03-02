import type { AjaxResult, AttendanceExcelDTO } from './data-contracts'
import request from './http-client'

class AttendanceAPI {
  /**
   * No description
   *
   * @tags 钉钉考勤
   * @name ImportExcel
   * @request POST:/attendance/import
   */
  importExcel = (
    data: {
      /** @format binary */
      file: File
      overtimeData?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/attendance/import`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 钉钉考勤
   * @name ImportOvertimeExcel
   * @request POST:/attendance/import/overtime
   */
  importOvertimeExcel = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/attendance/import/overtime`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 钉钉考勤
   * @name ExportExcel
   * @request POST:/attendance/export
   */
  exportExcel = (data: AttendanceExcelDTO, configs = {}) =>
    request<void, any>({
      url: `/attendance/export`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 钉钉考勤
   * @name DownLoadExcel
   * @request POST:/attendance/export/total
   */
  downLoadExcel = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<void, any>({
      url: `/attendance/export/total`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 钉钉考勤
   * @name OvertimeExcel
   * @request POST:/attendance/export/overtime
   */
  overtimeExcel = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<void, any>({
      url: `/attendance/export/overtime`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new AttendanceAPI()

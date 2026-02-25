import type {
  AjaxResult,
  CourseRecordDTO,
  IntegralRecordDTO,
  ManageUserDTO,
  PageDTO,
  SchoolCourseDTO,
  SchoolLectureDTO,
  SchoolPageDTO
} from './data-contracts'
import request from './http-client'

class SchoolAPI {
  /**
   * No description
   *
   * @tags 商学院
   * @name SaveCourseRecord
   * @summary 新增听课记录
   * @request POST:/school/record/save
   */
  saveCourseRecord = (data: CourseRecordDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/record/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name UpdateManageUser
   * @summary 编辑人员
   * @request POST:/school/manage/update
   */
  updateManageUser = (data: ManageUserDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/manage/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name SaveManageUser
   * @summary 新增人员
   * @request POST:/school/manage/save
   */
  saveManageUser = (data: ManageUserDTO[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/manage/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetManagePage
   * @summary 分页查询商学院学员积分管理
   * @request POST:/school/manage/page
   */
  getManagePage = (data: SchoolPageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/manage/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name DelManageUser
   * @summary 批量删除人员
   * @request POST:/school/manage/delete
   */
  delManageUser = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/manage/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name UpLecture
   * @summary 编辑开课记录
   * @request POST:/school/lecture/update
   */
  upLecture = (data: SchoolLectureDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/lecture/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name SaveLecture
   * @summary 新增培训开课
   * @request POST:/school/lecture/save
   */
  saveLecture = (data: SchoolLectureDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/lecture/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetLecturePage
   * @summary 分页查询上课记录
   * @request POST:/school/lecture/page
   */
  getLecturePage = (data: SchoolPageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/lecture/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetLectureList
   * @summary 分页查询开课记录
   * @request POST:/school/lecture/list
   */
  getLectureList = (data: SchoolPageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/lecture/list`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name DeleteLecture
   * @summary 删除开课记录
   * @request POST:/school/lecture/delete
   */
  deleteLecture = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/lecture/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name UpdateIntegralRecord
   * @summary 编辑积分记录
   * @request POST:/school/integral/update
   */
  updateIntegralRecord = (data: IntegralRecordDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/integral/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name SaveIntegralRecord
   * @summary 新增积分记录
   * @request POST:/school/integral/save
   */
  saveIntegralRecord = (data: IntegralRecordDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/integral/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetIntegralPage
   * @summary 分页查询积分记录
   * @request POST:/school/integral/page
   */
  getIntegralPage = (data: PageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/integral/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name DeleteIntegralRecords
   * @summary 删除积分记录
   * @request POST:/school/integral/delete
   */
  deleteIntegralRecords = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/integral/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name UpCourse
   * @summary 修改课程
   * @request POST:/school/course/update
   */
  upCourse = (data: SchoolCourseDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/course/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name SaveCourse
   * @summary 新增课程
   * @request POST:/school/course/save
   */
  saveCourse = (data: SchoolCourseDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/course/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetCoursePage
   * @summary 分页查询课程
   * @request POST:/school/course/page
   */
  getCoursePage = (data: PageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/course/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name DelCourse
   * @summary 批量删除课程
   * @request POST:/school/course/delete
   */
  delCourse = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/course/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetManageList
   * @summary 查询商学院学员列表
   * @request GET:/school/manage/list
   */
  getManageList = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/school/manage/list`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetManageUserDetail
   * @summary 学员详情
   * @request GET:/school/manage/detail
   */
  getManageUserDetail = (
    query?: {
      /** @format int64 */
      code?: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/school/manage/detail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetLectureDetail
   * @summary 开课记录详情
   * @request GET:/school/lecture/detail
   */
  getLectureDetail = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/school/lecture/detail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 商学院
   * @name GetCourseDetails
   * @summary 查询课程详细信息
   * @request GET:/school/course/details
   */
  getCourseDetails = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/school/course/details`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new SchoolAPI()

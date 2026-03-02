import type { AjaxResult, SchoolCourseCategory } from './data-contracts'
import request from './http-client'

class CourseAPI {
  /**
   * No description
   *
   * @tags 课程分类
   * @name UpCourseCategory
   * @summary 修改课程分类名称
   * @request POST:/course/category/update
   */
  upCourseCategory = (data: SchoolCourseCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/course/category/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 课程分类
   * @name SaveCourseCategory
   * @summary 新增课程分类
   * @request POST:/course/category/save
   */
  saveCourseCategory = (data: SchoolCourseCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/course/category/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 课程分类
   * @name DelCourseCategory
   * @summary 删除课程分类
   * @request POST:/course/category/delete
   */
  delCourseCategory = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/course/category/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 课程分类
   * @name GetCategoryList
   * @summary 获取所有的分类
   * @request GET:/course/category/list
   */
  getCategoryList = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/course/category/list`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new CourseAPI()

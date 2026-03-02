export type JsonNode = any

export interface RObject {
  /** @format int32 */
  code?: number
  msg?: string
  data?: any
}

/** 建议记录实体 */
export interface SuggestRecordDTO {
  /**
   * 建议ID
   * @format int64
   */
  suggestId?: number
  /** 标题 */
  title?: string
  /** 内容 */
  content?: string
  /**
   * 提交人用户ID
   * @format int64
   */
  userId?: number
  /**
   * 提交类型(0：意见反馈，1：举报)
   * @format int32
   */
  suggestType?: number
  /**
   * 接收者用户ID
   * @format int64
   */
  recvUserId?: number
  /** 附件列表 */
  fileList?: string[]
}

/** 分页查询条件 */
export interface PageDTO {
  /**
   * 分页页码
   * @format int32
   * @min 1
   */
  page: number
  /**
   * 分页数量
   * @format int32
   * @min 1
   */
  pageSize: number
  /** 根据名称模糊查询 */
  conditions?: string
  /** 根据编码模糊查询 */
  code?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 关键字 */
  required?: string
  /** 删除状态 */
  isDel?: boolean
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 起始时间
   * @format date-time
   */
  startTime?: string
  /**
   * 结束时间
   * @format date-time
   */
  endTime?: string
  /**
   * 部门id
   * @format int64
   */
  deptId?: number
}

export interface CourseRecordDTO {
  /**
   * 开课id
   * @format int64
   */
  lectureId?: number
  /**
   * 人员ID
   * @format int64
   */
  userId?: number
  /** 分数 */
  userPoint?: string
  /**
   * 积分
   * @format int32
   */
  userIntegral?: number
  /** 变动记录 */
  userChangeContent?: string
}

export interface AjaxResult {
  empty?: boolean
  [key: string]: any
}

export interface ManageUserDTO {
  /**
   * 用户ID
   * @format int64
   */
  userId?: number
  /**
   * 听课次数
   * @format int32
   */
  attendanceCount?: number
  /**
   * 讲课次数
   * @format int32
   */
  lectureCount?: number
  /**
   * 积分
   * @format int32
   */
  integral?: number
  /** 备注 */
  remark?: string
  /**
   * 更新版本号（数据库同步锁）
   * @format int32
   */
  updateVersion?: number
}

export interface SchoolPageDTO {
  /**
   * 分页页码
   * @format int32
   * @min 1
   */
  page: number
  /**
   * 分页数量
   * @format int32
   * @min 1
   */
  pageSize: number
  /** 根据名称模糊查询 */
  conditions?: string
  /** 根据编码模糊查询 */
  code?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 关键字 */
  required?: string
  /** 删除状态 */
  isDel?: boolean
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 起始时间
   * @format date-time
   */
  startTime?: string
  /**
   * 结束时间
   * @format date-time
   */
  endTime?: string
  /**
   * 部门id
   * @format int64
   */
  deptId?: number
  /** 用户id集合 */
  userIdList?: number[]
  /** 用户名称 */
  userName?: string
  /** @format int32 */
  offsite?: number
}

/** 课程参与人员列表 */
export interface CourseUserDTO {
  /**
   * 课程参与类型
   * @format int32
   */
  lectureJoinType?: number
  /**
   * 人员ID
   * @format int64
   */
  userId?: number
  /** 分数 */
  userPoint?: string
  /**
   * 积分
   * @format int32
   */
  userIntegral?: number
  /** 变动记录 */
  userChangeContent?: string
}

export interface SchoolLectureDTO {
  /**
   * 开课ID
   * @format int64
   */
  lectureId?: number
  /** 课程编码 */
  courseCode?: string
  /**
   * 开课类型
   * @format int32
   */
  lectureCourseType?: number
  /**
   * 是否考核，0为考核，-1为不考核
   * @format int32
   */
  shouldTest?: number
  /**
   * 开课时间
   * @format date-time
   */
  lectureTime?: string
  /** 课程参与人员列表 */
  userList?: CourseUserDTO[]
}

export interface IntegralRecordDTO {
  /**
   * 积分记录ID
   * @format int64
   */
  id?: number
  /**
   * 用户ID
   * @format int64
   */
  userId?: number
  /**
   * 积分变动类型
   * @format int32
   */
  integralChangeType?: number
  /**
   * 积分变动
   * @format int32
   */
  integralChange?: number
  /** 积分变动记录 */
  changeContent?: string
}

export interface SchoolCourseDTO {
  /**
   * 课程编码
   * @pattern ^SC-[a-zA-Z0-9-]+
   */
  courseCode: string
  /** 课程名 */
  courseName?: string
  /** 课程分类 */
  courseCateCode?: string
  /** 课程url */
  courseVideoUrl?: string
  /** 备注 */
  remark?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 更新版本号（数据库同步锁）
   * @format int32
   */
  updateVersion?: number
}

export interface WorkRecordRule {
  /**
   * 规则ID
   * @format int32
   */
  ruleId?: number
  /** 规则名称 */
  ruleName?: string
  /**
   * 开始小时
   * @format int32
   */
  startHour?: number
  /**
   * 开始分钟
   * @format int32
   */
  startMin?: number
  /**
   * 结束小时
   * @format int32
   */
  endHour?: number
  /**
   * 结束分钟
   * @format int32
   */
  endMin?: number
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  /**
   * 创建用户ID
   * @format int64
   */
  createUser?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /** 备注 */
  remark?: string
  /** 规格颜色 */
  ruleColor?: string
}

export interface WorkRecordMArrange {
  /**
   * 部门id
   * @format int32
   */
  deptId?: number
  /** 员工姓名 */
  workerName: string
  /**
   * 第一日规则ID
   * @format int32
   */
  week1Rule?: number
  /**
   * 第二日规则ID
   * @format int32
   */
  week2Rule?: number
  /**
   * 第三日规则ID
   * @format int32
   */
  week3Rule?: number
  /**
   * 第四日规则ID
   * @format int32
   */
  week4Rule?: number
  /**
   * 第五日规则ID
   * @format int32
   */
  week5Rule?: number
  /**
   * 第六日规则ID
   * @format int32
   */
  week6Rule?: number
  /**
   * 第七日规则ID
   * @format int32
   */
  week7Rule?: number
  /**
   * 创建用户ID
   * @format int64
   */
  createUser?: number
  /**
   * 创建时间
   * @format date-time
   */
  createTime?: string
  /**
   * 是否删除
   * @format int32
   */
  isDel?: number
  /** 备注 */
  remark?: string
  /** @format int32 */
  marrangeId?: number
  marrangeName?: string
}

export interface KnowCate {
  /** @format int32 */
  knowledgeCateId?: number
  knowledgeCateName?: string
  /** @format int32 */
  isDel?: number
}

export interface Knowledge {
  /** @format int64 */
  knowledgeId?: number
  askInfo?: string
  answerInfo?: string
  answerContent?: string
  answerFile?: string
  answerFileDesc?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  cateId?: number
  knowCate?: KnowCate
}

export interface KnowCateRel {
  /** @format int64 */
  cateRelId?: number
  /** @format int32 */
  cateId?: number
  /** @format int64 */
  userId?: number
  /** @format int32 */
  deptId?: number
  userName?: string
  deptName?: string
}

export interface KnowCateVo {
  /** @format int32 */
  knowledgeCateId?: number
  knowledgeCateName?: string
  /** @format int32 */
  isDel?: number
  knowCateRelList?: KnowCateRel[]
}

export interface KnowAskVo {
  /** @format int64 */
  id?: number
  ask?: string
  /** @format int64 */
  createUser?: number
  createUserName?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  askStatus?: number
  /** @format int64 */
  knowledgeRel?: number
  knowledge?: Knowledge
}

export interface KnowledgeQo {
  /** @format int64 */
  knowledgeId?: number
  askInfo?: string
  answerInfo?: string
  answerContent?: string
  answerFile?: string
  answerFileDesc?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  isDel?: number
  /** @format int32 */
  cateId?: number
  knowCate?: KnowCate
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
}

export interface KnowAskQo {
  /** @format int64 */
  id?: number
  ask?: string
  /** @format int64 */
  createUser?: number
  createUserName?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  askStatus?: number
  /** @format int64 */
  knowledgeRel?: number
  /** @format int32 */
  page?: number
  /** @format int32 */
  pageSize?: number
}

export interface KnowAsk {
  /** @format int64 */
  id?: number
  ask?: string
  /** @format int64 */
  createUser?: number
  createUserName?: string
  /** @format date-time */
  createTime?: string
  /** @format int32 */
  askStatus?: number
  /** @format int64 */
  knowledgeRel?: number
}

export interface ChatAIDTO {
  /** 模型ID */
  modelId?: string
  /** 聊天内容 */
  chatMsg?: string
}

export interface SchoolCourseCategory {
  /**
   * 课程分类编码
   * @pattern ^CC-[a-z0-9-A-Z]+
   */
  courseCateCode: string
  /**
   * 课程分类父编码
   * @pattern ^CC-[a-z0-9-A-Z]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 软删除，0为未删除，1为已删除
   * @format int32
   */
  isDel?: number
}

export interface BookCategory {
  /**
   * 书籍分类编码
   * @pattern ^BC-[a-z0-9-A-Z]+
   */
  bookCateCode: string
  /**
   * 书籍分类父编码
   * @pattern ^BC-[a-z0-9-A-Z]+
   */
  parentCateCode?: string
  /** 分类名称 */
  cateName?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 软删除
   * @format int32
   */
  isDel?: number
}

export interface BookRepoDTO {
  /**
   * 书籍编码
   * @pattern ^BO-[a-zA-Z0-9-]+
   */
  bookCode: string
  /** 书名 */
  bookName?: string
  /** 书分类 */
  bookCateCode?: string
  /**
   * 数量
   * @format int32
   */
  bookNum?: number
  /**
   * 当前状态 0 启用, -1 禁用
   * @format int32
   */
  curStatus?: number
  /** 备注 */
  remark?: string
  /**
   * 排序
   * @format int32
   */
  sortNo?: number
  /**
   * 更新版本号（数据库同步锁）
   * @format int32
   */
  updateVersion?: number
}

export interface BookBorrowDTO {
  /** 书籍编码 */
  bookCode?: string
  /**
   * 预计归还时间
   * @format date-time
   */
  predictReturnTime?: string
  /**
   * 借阅人ID
   * @format int64
   */
  borrowUserId?: number
  /**
   * 数量
   * @format int32
   */
  num?: number
  validReturnTime?: boolean
}

export interface AttendanceExcelDTO {
  /** 列标题 */
  columnHeadings?: string[]
  /** 数据列表 */
  data?: Record<string, string>[]
  beforeHeaders?: string[]
  /** 班次信息 */
  arrangeMap?: Record<string, Record<string, WorkRecordArrangeSub>>
  overtimeData?: OvertimeExcelVO[]
}

export interface OvertimeExcelVO {
  /** 加班名单 */
  employeeName?: string
  /** 开始时间 */
  startTime?: string
  /** 结束时间 */
  endTime?: string
  /** 加班时长 */
  overTime?: string
  /** 审批结果 */
  approvalResult?: string
}

/** 班次信息 */
export interface WorkRecordArrangeSub {
  /**
   * 子表ID
   * @format int64
   */
  subId?: number
  /**
   * 排班ID
   * @format int64
   */
  arrangeId?: number
  /** 工作日 */
  workDay?: string
  /** 员工姓名 */
  workerName?: string
  /**
   * 开始小时
   * @format int32
   */
  startHour?: number
  /**
   * 开始分钟
   * @format int32
   */
  startMin?: number
  /**
   * 结束小时
   * @format int32
   */
  endHour?: number
  /**
   * 结束分钟
   * @format int32
   */
  endMin?: number
  /**
   * 规则id
   * @format int32
   */
  ruleId?: number
  /**
   * 排班状态
   * @format int32
   */
  status?: number
  /** 规则名称 */
  ruleName?: string
  /** 规格颜色 */
  ruleColor?: string
}

export interface WorkRecordArrangeDTO {
  /**
   * 排班ID
   * @format int64
   */
  arrangeId?: number
  /** 排班名称 */
  arrangeName?: string
  /** 排班月份 */
  arrangeMonth: string
  /** 备注 */
  remark?: string
  /**
   * 部门ID
   * @format int64
   */
  deptId?: number
  /** 排班子表信息 */
  arrangeSubList?: WorkRecordArrangeSub[]
}

export interface WorkRecordQueryDTO {
  /**
   * 分页页码
   * @format int32
   * @min 1
   */
  page: number
  /**
   * 分页数量
   * @format int32
   * @min 1
   */
  pageSize: number
  /** 根据名称模糊查询 */
  conditions?: string
  /** 根据编码模糊查询 */
  code?: string
  /** 通用分类 */
  category?: string[]
  /** 通用类别 */
  type?: string
  /** 关键字 */
  required?: string
  /** 删除状态 */
  isDel?: boolean
  /**
   * 用户id
   * @format int64
   */
  userId?: number
  /**
   * 起始时间
   * @format date-time
   */
  startTime?: string
  /**
   * 结束时间
   * @format date-time
   */
  endTime?: string
  /**
   * 部门id
   * @format int64
   */
  deptId?: number
  /**
   * 排班id
   * @format int64
   */
  arrangeId?: number
  /** 排班月份 */
  arrangeMonth?: string
}

export interface EnumVO {
  description?: string
  /** @format int32 */
  code?: number
}

import dayjs from 'dayjs'
import format from 'number-format.js'
import { isEmpty } from './'

export function YYYYMMDD(str: any) {
  return str ? dayjs(str).format('YYYY-MM-DD HH:mm:ss') : ''
}

export function safeParse(list) {
  return Array.isArray(list) ? list : []
}

export function YYYYMM(str: any) {
  return str ? dayjs(str).format('YYYY-MM-DD') : ''
}

export function MMDD(str: any) {
  return str ? dayjs(str).format('HH:mm:ss') : ''
}

export function amountFormatter(val: number) {
  if (isEmpty(val)) return ''
  return format('#,##0.00', val)
}

export function thousandDivider(val: number) {
  if (isEmpty(val) || val === 0) return 0
  return format('#,###.', val)
}

export function inputAmountFormatter(mask: string = '#,##0.##') {
  return function (val) {
    if (!val) return val
    if (val === '.') return '0.'

    val = `${val}`.replace(/[^\d.]+/g, '')
    const strList = val.split('')
    if (strList.slice(-1) === '.') {
      if (strList.filter((i) => i === '.').length >= 2) {
        return format(mask, val.substring(0, val.length - 1))
      } else {
        return format(mask, val) + '.'
      }
    } else {
      return format(mask, val)
    }
  }
}

export function timeFormat(
  row: any,
  col: any,
  val: dayjs.ConfigType,
  index: any
) {
  if (isEmpty(val)) return ''
  return YYYYMMDD(val)
}

export const amountFormat = (row: any, col: any, val: number, index?: any) => {
  return amountFormatter(val)
}

export const amountFormatRatio = (val: number, index?: any) => {
  return amountFormatter(val)
}

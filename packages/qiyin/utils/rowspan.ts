/**
 * 只针对已排好序的数据合并
 * @param param0
 * @param key 需要合并的数据key值 eg:['systemOrderNoInfo']
 * @param data 合并数据
 * @returns
 */

export function spanMethod({ row, column, rowIndex, columnIndex }, key, data) {
  //定义需要合并的列字段，有哪些列需要合并，就自定义添加字段即可
  const fields = key
  // 当前行的数据
  const cellValue = row[column.property]
  // 判断只合并定义字段的列数据
  if (cellValue && fields.includes(column.property)) {
    //上一行数据
    const prevRow = data[rowIndex - 1]
    //下一行数据
    let nextRow = data[rowIndex + 1]
    // 当上一行的数据等于当前行数据时，当前行单元格隐藏
    if (prevRow && prevRow[column.property] === cellValue) {
      return { rowspan: 0, colspan: 0 }
    } else {
      // 反之，则循环判断若下一行数据等于当前行数据，则当前行开始进行合并单元格
      let countRowspan = 1 //用于合并计数多少单元格
      while (nextRow && nextRow[column.property] === cellValue) {
        nextRow = data[++countRowspan + rowIndex]
      }
      if (countRowspan > 1) {
        return { rowspan: countRowspan, colspan: 1 }
      }
    }
  }
}

/***
 * 只针对已排好序的数据合并 目的是整理合并数据 spanMap
 * @param data 合并数据
 *
 * @param mergeField 
 * 需要合并的数据key值 eg['designImage_designList,systemOrderNo'] 只针对图片
 * 指定对象数组designList里designImage合并 前提是systemOrderNo相等
 * 
 * 需要合并的数据key值 eg['productMain.productRealNum']
 * 指定对象productMain里productRealNum合并
 * 
 * 需要合并的数据key值 eg['systemOrderNo'] systemOrderNo key值合并
 *
 * @param spanMap 记录合并数据 初始值为{} 
 * 
 */
export function getSpanArr(data, mergeField, spanMap) {
  if (!mergeField.length) {
    return
  }
  for (let i = 0; i < data.length; i++) {
    if (i === 0) {
      // 对于第一个元素，初始化每个指定的合并字段在spanMap对象中的信息
      mergeField.forEach((column) => {
        const item = column.split(',')
        const key = item[0].split('.')[0]
        const deeparr = column.includes('_')

        const deepobj = column.includes('.')
        if (deepobj) {
          spanMap[column.split(',')[0]] = {
            spanArr: [1], // spanArr用于存储连续元素的数量，初始值为1，因为至少有一个连续元素
            pos: 0 // pos表示当前处理的连续元素的位置
          }
        }
        if (deeparr) {
          spanMap[column.split(',')[0].split('_')[1]] = {
            spanArr: [1], // spanArr用于存储连续元素的数量，初始值为1，因为至少有一个连续元素
            pos: 0 // pos表示当前处理的连续元素的位置
          }
        }
        spanMap[key] = {
          spanArr: [1], // spanArr用于存储连续元素的数量，初始值为1，因为至少有一个连续元素
          pos: 0 // pos表示当前处理的连续元素的位置
        }
      })
    } else {
      // 对于后续元素，逐个处理指定的合并字段
      mergeField.forEach((column) => {
        const columnArr = column.split(',')
        let key = columnArr[0].split('.')[0]
        const deeparr = column.includes('_')
        let keys = ''
        let keysObj = ''
        if (deeparr) {
          keys = column.split('_')[0]
        }

        const deepobj = column.includes('.')
        if (deepobj) {
          keysObj = column.split(',')[0]
        }

        const res = columnArr.every((item) => {
          // 空值不合并
          if (data[i][item] === '' || data[i - 1][item] === '') {
            return false
          }
          // 数组 数组对象中某个字段相比较
          if (item?.split('_')[0] === keys) {
            key = item?.split('_')[1]
            return (
              data[i][key]?.map((val) => val[keys]).join(',') ===
              data[i - 1][key]?.map((val) => val[keys]).join(',')
            )
          } else if (item === keysObj) {
            // 对象   对象的key
            key = keysObj
            let preKey = item?.split('.')[0]
            let valKey = item?.split('.')[1]
            return data[i][preKey][valKey] === data[i - 1][preKey][valKey]
          } else {
            return data[i][item] === data[i - 1][item]
          }
        })
        if (res) {
          // 如果当前元素的指定字段与前一个元素的指定字段相同，表示可以合并
          // 则增加spanArr中对应字段的位置处的值，并将0添加到spanArr表示有另一个连续元素
          spanMap[key].spanArr[spanMap[key].pos] += 1
          spanMap[key].spanArr.push(0)
        } else {
          // 如果当前元素的指定字段与前一个元素的指定字段不同，表示连续序列中断
          // 则将1添加到spanArr表示开始了一个新的连续元素序列，并更新pos为当前位置
          spanMap[key].spanArr.push(1)
          spanMap[key].pos = i
        }
      })
    }
  }
}

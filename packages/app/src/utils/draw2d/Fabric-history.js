/**
 * 覆盖 initialize 函数以调用 _historyInit();
 */
fabric.Canvas.prototype.initialize = (function (originalFn) {
  return function (...args) {
    originalFn.call(this, ...args)
    this._historyInit()
    return this
  }
})(fabric.Canvas.prototype.initialize)

/**
 * 覆盖 dispose 函数以调用 _historyDispose();
 */
fabric.Canvas.prototype.dispose = (function (originalFn) {
  return function (...args) {
    originalFn.call(this, ...args)
    this._historyDispose()
    return this
  }
})(fabric.Canvas.prototype.dispose)

/**
 * 返回当前 canvas 的状态字符串
 */
fabric.Canvas.prototype._historyNext = function () {
  return JSON.stringify(this.toDatalessJSON(this.extraProps))
}

/**
 * 返回一个包含 fabricjs 事件映射的对象
 */
fabric.Canvas.prototype._historyEvents = function () {
  return {
    'object:added': (e) => this._historySaveAction(e),
    'object:removed': (e) => this._historySaveAction(e),
    'object:modified': (e) => this._historySaveAction(e),
    'object:skewing': (e) => this._historySaveAction(e)
  }
}

/**
 * 插件的初始化
 */
fabric.Canvas.prototype._historyInit = function () {
  this.historyStack = []
  this.historyIndex = 0
  this.historyMaxLength = 100
  this.extraProps = [
    'id',
    'gradientAngle',
    'selectable',
    'hasControls',
    'linkData',
    'editable',
    'extensionType',
    'extension'
  ]
  this.historyNextState = this._historyNext()
  // 需要两次操作的标记，为true时表示当前操作记录为最新记录，需要撤销两步，因为最顶层的是当前的最新记录，undo一次后后置为false
  this.isLatestHistoryState = true
  // 正在读取历史记录的标记，为 true 时不允许 undo/redo
  this.isLoadingHistory = false

  this.on(this._historyEvents())
}
/**
 * 移除自定义事件监听器
 */
fabric.Canvas.prototype._historyDispose = function () {
  this.off(this._historyEvents())
}

fabric.Canvas.prototype._historySaveAction = function (e) {
  if (this.historyProcessing) return
  if (!e || (e.target && !e.target.excludeFromExport)) {
    const json = this._historyNext()
    // 当前操作记录非最新记录，更新记录前需要校正历史索引，不然会丢失一个记录（undo时撤销了两次记录）。理论上不会超出历史记录上限，不过还是加了限制
    !this.isLatestHistoryState &&
      (this.isLatestHistoryState = true) &&
      this.historyIndex < this.historyMaxLength &&
      this.historyIndex++
    // 每次的最新操作都要清空历史索引之后的记录，防止redo旧记录，不然可能会redo之前某个阶段的操作记录
    this.historyStack.length > this.historyIndex &&
      this.historyStack.splice(this.historyIndex)
    // 最多保存 historyMaxLength 条记录
    if (this.historyIndex >= this.historyMaxLength) this.historyStack.shift()
    this.historyIndex < this.historyMaxLength && this.historyIndex++
    this.historyStack.push(json)
    this.historyNextState = this._historyNext()
  }
}
/**
 * 撤销最新的历史记录。
 */
fabric.Canvas.prototype.undo = function (callback) {
  if (this.isLoadingHistory) return
  if (this.historyIndex <= 0) return
  // The undo process will render the new states of the objects
  // Therefore, object:added and object:modified events will triggered again
  // To ignore those events, we are setting a flag.
  this.historyProcessing = true

  // 当前操作记录为最新记录，需要撤销两步，因为最顶层的是当前的最新记录
  this.isLatestHistoryState &&
    this.historyIndex-- &&
    (this.isLatestHistoryState = false)
  const history = this.historyStack[--this.historyIndex]
  if (history) {
    // Push the current state to the redo history
    this.historyNextState = history
    this._loadHistory(history, 'history:undo', callback)
  } else {
    this.historyIndex < 0 && (this.historyIndex = 0)
    this.historyProcessing = false
  }
}

fabric.Canvas.prototype.redo = function (callback) {
  if (this.isLoadingHistory) return
  if (this.historyIndex >= this.historyStack.length) return
  // The undo process will render the new states of the objects
  // Therefore, object:added and object:modified events will triggered again
  // To ignore those events, we are setting a flag.
  this.historyProcessing = true
  // 当前操作记录不是最新记录（被撤销过），需要恢复两步，抵消最初撤销时撤销两步的操作
  !this.isLatestHistoryState &&
    ++this.historyIndex &&
    (this.isLatestHistoryState = true)
  const history = this.historyStack[this.historyIndex]
  if (history) {
    // Every redo action is actually a new action to the undo history
    this.historyNextState = history
    this._loadHistory(history, 'history:redo', callback)
    this.historyIndex++
  } else {
    this.historyProcessing = false
  }
}

/**
 * 加载历史状态
 */
fabric.Canvas.prototype._loadHistory = function (history, event, callback) {
  this.isLoadingHistory = true
  var that = this

  // 需要把历史记录中的 workspace 的 evented 属性设置为 false，否则会导致历史记录恢复后，鼠标悬浮 workspace 出现可操作的样式
  const workspaceHistory = history.objects?.find(
    (item) => item.id === 'workspace'
  )
  workspaceHistory && (workspaceHistory.evented = false)

  this.loadFromJSON(history, function () {
    that.renderAll()
    that.fire(event)
    that.historyProcessing = false
    that.isLoadingHistory = false

    if (callback && typeof callback === 'function') callback()
  })
}

/**
 * 清除撤销和重做历史堆栈
 */
fabric.Canvas.prototype.clearHistory = function (type) {
  const one = this.historyStack.pop()
  if (!type || !one) {
    this.historyStack = []
    this.historyIndex = 0
    this.fire('history:clear')
  } else {
    this.historyStack = [one]
    this.historyIndex = 1
    this.fire('history:clear')
  }
  this.isLatestHistoryState = true
}

/**
 * 清除撤销历史堆栈
 */
fabric.Canvas.prototype.clearUndo = function () {
  this.historyStack.splice(this.historyIndex)
}

fabric.Canvas.prototype.refreshHistory = function () {
  this.historyProcessing = false
  this.historyStack.splice(--this.historyIndex)
  this._historySaveAction()
}

/**
 * 开启历史记录
 */
fabric.Canvas.prototype.onHistory = function () {
  this.historyProcessing = false

  this._historySaveAction()
}

/**
 * 检查是否有可以撤销的操作
 */
fabric.Canvas.prototype.canUndo = function () {
  return this.historyIndex > 0
}

/**
 * 检查是否有可以重做的操作
 */
fabric.Canvas.prototype.canRedo = function () {
  return this.historyStack.length > this.historyIndex
}

/**
 * 关闭历史记录
 */
fabric.Canvas.prototype.offHistory = function () {
  this.historyProcessing = true
}

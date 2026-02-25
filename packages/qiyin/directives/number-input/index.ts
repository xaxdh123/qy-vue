import { vNumberInput } from './number-input'

export {
  vNumberInput
}

export default {
  install(app: any) {
    app.directive('number-input', vNumberInput)
  }
}
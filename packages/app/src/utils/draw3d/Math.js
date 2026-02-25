export default class MathUtils {
  constructor() {}

  static random(min, max) {
    const value = Math.random() * (max - min) + min
    return value
  }
}

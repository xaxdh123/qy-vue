import { GlobalAPI } from '@api/index'
import useConfig from '@qiyin/hooks/useConfig'

export default useConfig(GlobalAPI.getConfig)

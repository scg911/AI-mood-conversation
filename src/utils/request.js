import axios from 'axios'
import { useUserStore } from '@/stores'
import { ElMessage } from 'element-plus'
import router from '@/router'
const baseURL = '/api'
const instance = axios.create({
  // 基础地址和超时时间
  baseURL,
  timeout: 5000,
})
// 添加请求拦截器
instance.interceptors.request.use(
  (config) => {
    // 在发送请求之前做些什么
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.token = userStore.token
    }
    return config
  },
  (error) => {
    // 对请求错误做些什么
    return Promise.reject(error)
  },
)

// 添加响应拦截器
instance.interceptors.response.use(
  (response) => {
    // 2xx 范围内的状态码都会触发该函数。
    // 对响应数据做点什么
    const { data, config } = response
    if (data.code === '200') {
      return response
    } else {
      if (data.code === '-1') {
        if (!config.url?.includes('/login')) {
          ElMessage.error(data.msg || '登录过期,请重新登录')
          router.push('/login')
          // 清除登录信息
          const userStore = useUserStore()
          userStore.removeToken()
        } else {
          ElMessage.error(data.msg || '登录过期,请重新登录')
          return Promise.reject('网络请求失败')
        }
      }
    }
    return response
  },
  (error) => {
    // 超出 2xx 范围的状态码都会触发该函数。
    // 对响应错误做点什么
    return Promise.reject(error)
  },
)
export default instance

export { baseURL }

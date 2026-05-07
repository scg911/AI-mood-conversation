import request from '@/utils/request'
export const manerLogin = (obj) => {
  return request.post('/user/login', obj)
}
export const userRegister = (obj) => {
  return request.post('/user/add', obj)
}
export const userLoginout = () => {
  return request.post('/user/logout')
}

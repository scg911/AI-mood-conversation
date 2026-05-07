import request from '@/utils/request'
export const getChannel = () => {
  return request.get('/knowledge/category/tree')
}
export const getArticle = (obj) => {
  return request.get('/knowledge/article/page', {
    params: obj,
  })
}
export const handelDelArticle = (id) => {
  return request.delete(`/knowledge/article/${id}`)
}
export const updateArticleStatus = (id, obj) => {
  return request.put(`/knowledge/article/${id}/status`, obj)
}
export const uploadImg = (file, businessInfo) => {
  const formdata = new FormData()
  formdata.append('file', file)
  formdata.append('businessType', 'ARTICLE')
  formdata.append('businessId', businessInfo.businessId)
  formdata.append('businessField', 'cover')
  return request.post('/file/upload', formdata, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}
export const addArticle = (obj) => {
  return request.post('/knowledge/article', obj)
}
export const updateArticle = (id, obj) => {
  return request.put(`/knowledge/article/${id}`, obj)
}
export const getArticleDetail = (id) => {
  return request.get(`/knowledge/article/${id}`)
}
//咨询会话api
export const getConsultList = (obj) => {
  return request.get('/psychological-chat/sessions', {
    params: obj,
  })
}
export const getConsultDetail = (sessionId) => {
  return request.get(`/psychological-chat/sessions/${sessionId}/messages`)
}
// 情绪日记api
export const getEmotionList = (obj) => {
  return request.get('/emotion-diary/admin/page', {
    params: obj,
  })
}
export const delEmotionData = (id) => {
  return request.delete(`/emotion-diary/admin/${id}`)
}
// 综合图表分析
export const echartDate = () => {
  return request.get('/data-analytics/overview')
}

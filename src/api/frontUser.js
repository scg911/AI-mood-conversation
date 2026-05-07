import request from '@/utils/request'
export const submitMoodInfo = (obj) => {
  return request.post('/emotion-diary', obj)
}
export const knowledgeData = (obj) => {
  return request.get('/knowledge/article/page', {
    params: obj,
  })
}
export const knowledgeDetail = (id) => {
  return request.get(`/knowledge/article/${id}`)
}
// ai对话
export const createConversation = (obj) => {
  return request.post('/psychological-chat/session/start', obj)
}
export const getConversationList = (obj) => {
  return request.get('/psychological-chat/sessions', {
    params: obj,
  })
}
export const delConsultSession = (sessionId) => {
  return request.delete(`/psychological-chat/sessions/${sessionId}`)
}
export const getMessageList = (sessionId) => {
  return request.get(`/psychological-chat/sessions/${sessionId}/messages`)
}
export const getAIAnalysisData = (sessionId) => {
  return request.get(`/psychological-chat/session/${sessionId}/emotion`)
}

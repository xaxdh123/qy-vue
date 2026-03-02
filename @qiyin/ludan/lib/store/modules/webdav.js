import { defineStore } from 'pinia'
import { createClient, AuthType } from 'webdav'

export const useWebdavStore = defineStore('auth', {
  state: () => ({
    sessions: [],
    currentSession: { username: 'admin', password: 'admin' }
  }),
  actions: {
    async getFile(user) {
      const client = createClient(user.webdavPath, {
        authType: AuthType.Password,
        username: user.webdavUsername,
        password: user.webdavUsername
      })
      return client
    }
  }
})

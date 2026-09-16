// src/lib/axios.js
import axios from 'axios'

export default axios.create({
  baseURL: '', // or your backend URL
  withCredentials: true
})

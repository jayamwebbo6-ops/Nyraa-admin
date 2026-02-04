

import { createContext, useContext, useState, useEffect } from "react"
import axios from "axios"

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  // Check if user is logged in on app start
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("admin_token")
      if (token) {
        try {
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`
          const response = await axios.get("http://localhost:5000/api/auth/profile")
          setUser(response.data.user || response.data)
          setIsAuthenticated(true)
        } catch (error) {
          console.error("Error initializing auth:", error)
          logout()
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  const login = async (username, password) => {
    try {
      const response = await axios.post("http://localhost:5000/api/auth/admin/login", {
        username,
        password,
      })

      if (response.data.success) {
        const { token, user: userData } = response.data

        // Store only the token and login status in localStorage
        localStorage.setItem("admin_token", token)
        localStorage.setItem("admin_isLoggedIn", "true")

        // Set axios default header
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`

        // Update state
        setUser(userData)
        setIsAuthenticated(true)

        return true
      }
      return false
    } catch (error) {
      console.error("Login error:", error)
      return false
    }
  }

  const logout = () => {
    // Clear localStorage
    localStorage.removeItem("admin_token")
    localStorage.removeItem("admin_isLoggedIn")

    // Clear axios default header
    delete axios.defaults.headers.common["Authorization"]

    // Update state
    setUser(null)
    setIsAuthenticated(false)
  }

  const updateProfile = async (profileData) => {
    try {
      const token = localStorage.getItem("admin_token")
      const response = await axios.put("http://localhost:5000/api/auth/profile", profileData, {
        headers: { Authorization: `Bearer ${token}` },
      })

      const updatedUser = response.data.user || response.data
      setUser(updatedUser)

      return updatedUser
    } catch (error) {
      console.error("Update profile error:", error)
      throw error
    }
  }

  const uploadProfileImage = async (file) => {
    try {
      const token = localStorage.getItem("admin_token")
      const formData = new FormData()
      formData.append("avatar", file)

      const response = await axios.post("http://localhost:5000/api/auth/upload-avatar", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      })

      const updatedUser = response.data.user
      setUser(updatedUser)

      return updatedUser
    } catch (error) {
      console.error("Upload image error:", error)
      throw error
    }
  }

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const token = localStorage.getItem("admin_token")
      const response = await axios.put(
        "http://localhost:5000/api/auth/change-password",
        {
          currentPassword,
          password: newPassword,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      )

      return response.data
    } catch (error) {
      console.error("Change password error:", error)
      throw error
    }
  }

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    updateProfile,
    uploadProfileImage,
    changePassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

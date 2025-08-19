"use client"

import { useState, useEffect } from 'react'

export function useMobileDevice() {
  const [isMobileDevice, setIsMobileDevice] = useState(false)
  const [isTouchDevice, setIsTouchDevice] = useState(false)

  useEffect(() => {
    const checkMobileDevice = () => {
      // Check for mobile device
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      )
      
      // Check for touch support
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      
      setIsMobileDevice(isMobile)
      setIsTouchDevice(isTouch)
    }

    checkMobileDevice()
  }, [])

  return {
    isMobileDevice,
    isTouchDevice,
    isMobile: isMobileDevice || isTouchDevice
  }
}

'use client'

import React, { createContext, useContext } from 'react'

const NavigationContext = createContext({
  navigate: () => {},
  pathname: '/',
  theme: 'dark',
  activeMode: 'engineering',
  setManualMode: () => {},
})

export function NavigationProvider({ value, children }) {
  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  )
}

export function useAppNavigation() {
  return useContext(NavigationContext)
}

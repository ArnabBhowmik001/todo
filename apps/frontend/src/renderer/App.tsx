import React from 'react'
import { AppSidebar } from './components/layouts/app-sidebar'
import { SidebarProvider, SidebarTrigger } from './components/ui/sidebar'
import { ThemeProvider } from './components/theme-provider/theme-provider'
import { ModeToggle } from './components/ui/mode-toggle'
import { Toaster } from './components/ui/toaster'
import Dashboard from './components/layouts/dashboard'

const App = () => {
    return (
        <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
            <SidebarProvider>
                <AppSidebar />
                <main>
                    <SidebarTrigger />
                    <div className="flex h-screen w-screen">
   
                            
                            <Dashboard/>   
                    </div>
                    <Toaster />
                </main>
            </SidebarProvider>
        </ThemeProvider>
    )
}

export default App

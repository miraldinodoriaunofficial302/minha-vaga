import type { ReactNode } from "react";
import Navbar from "./navbar";
import Sidebar from "./sidebar";

export default function DashboardLayout({ children }: { children: ReactNode }){
    return(
        <div className="flex min-h-screen">
            <Sidebar />

            <div className="flex-1 flex flex-col">
                <Navbar />

                <main className="p-6 bg-muted/20 min-h-screen">
                    {children}
                </main>
            </div>
        </div>
    )
}
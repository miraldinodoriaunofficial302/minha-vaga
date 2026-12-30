import LoginForm from "./login.form";

export default function LoginPage(){
    return(
        <div className="flex items-center justify-center h-screen bg-slate-950 text-white p-4">
            <div className="w-full max-w-lg">
                <div className="max-w-sm mx-auto">
                    <h1 className="text-3xl font-bold mb-4">Login</h1>
                    <LoginForm />
                </div>
            </div>
        </div>
    )
}
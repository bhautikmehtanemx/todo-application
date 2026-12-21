import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../../services/api'
import { SignInSchema } from '../../schema/AuthSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'


const SignIn = () => {
    const navigate = useNavigate()

    const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(SignInSchema),
        defaultValues: {
            username: "",
            password: ""
        }
    })

    const onSubmit = async (data) => {
        try {
            const response = await loginUser(data);

            const token = response.token
            if (!token) {
                throw new Error("Login response does not contain a token");
            }
            localStorage.setItem("token", token);
            localStorage.setItem("username", data.username);

            navigate("/welcome");
        } catch (error) {
            setError("root", {
                message:
                    error.response?.data?.detail ||
                    error.message ||
                    "Invalid username or password",
            });

        }
    }

    const fieldClass = (hasError) =>
        `w-full rounded-xl border bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${
            hasError
                ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                : "border-slate-200 focus:border-indigo-400 focus:ring-indigo-100"
        }`;

    return (
        <div className="min-h-screen bg-[#f4f6fb] text-slate-800">
            <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
                <section className="hidden flex-col justify-between bg-slate-950 p-10 text-white lg:flex">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 shadow-lg shadow-indigo-500/30">
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l3 3L22 4" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">Workspace</p>
                            <p className="text-lg font-semibold leading-tight">Todo Dashboard</p>
                        </div>
                    </div>

                    <div>
                        <p className="text-sm text-indigo-200">Pick up where you left off</p>
                        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Welcome back.</h1>
                        <p className="mt-4 max-w-sm text-sm leading-6 text-slate-300">
                            Sign in to see open tasks, mark them complete, and keep the board up to date.
                        </p>
                    </div>

                    <p className="text-sm text-slate-400">Your tasks stay on this device until you log out.</p>
                </section>

                <section className="flex items-center justify-center px-4 py-10 sm:px-8">
                    <div className="w-full max-w-md">
                        <div className="mb-6 flex items-center gap-3 lg:hidden">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25">
                                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l3 3L22 4" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">Workspace</p>
                                <p className="text-lg font-semibold text-slate-900">Todo Dashboard</p>
                            </div>
                        </div>

                        <form className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8" onSubmit={handleSubmit(onSubmit)}>
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Account</p>
                            <h1 className="mt-1 text-2xl font-semibold text-slate-900">Sign in</h1>
                            <p className="mt-2 text-sm text-slate-500">Use your username and password to open the dashboard.</p>

                            <div className="mt-6 space-y-4">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="username">
                                        Username
                                    </label>
                                    <input
                                        id="username"
                                        className={fieldClass(errors.username)}
                                        type="text"
                                        placeholder="Enter your username"
                                        {...register("username")}
                                    />
                                    {errors.username && (
                                        <p className="mt-2 text-xs text-rose-600">{errors.username.message}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="password">
                                        Password
                                    </label>
                                    <input
                                        id="password"
                                        className={fieldClass(errors.password)}
                                        type="password"
                                        placeholder="Enter your password"
                                        {...register("password")}
                                    />
                                    {errors.password && (
                                        <p className="mt-2 text-xs text-rose-600">{errors.password.message}</p>
                                    )}
                                </div>

                                {errors.root && (
                                    <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{errors.root.message}</p>
                                )}

                                <button
                                    className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                                    type="submit"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? "Signing in..." : "Sign in"}
                                </button>
                            </div>

                            <p className="mt-6 text-sm text-slate-500">
                                Need an account?{" "}
                                <Link className="font-semibold text-indigo-600 hover:text-indigo-500" to="/signup">
                                    Sign up
                                </Link>
                            </p>
                        </form>
                    </div>
                </section>
            </div>
        </div>
    )
}

export default SignIn

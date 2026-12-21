import React from 'react'
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SignUpSchema } from '../../schema/AuthSchema';
import { registerUser } from '../../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const SignUp = () => {
    const navigate = useNavigate();
    const toast = useToast();

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(SignUpSchema),
        defaultValues: {
            name: "",
            username: "",
            email: "",
            password: "",
        },
    })

    const onSubmit = async (data) => {
        try {
            const response = await registerUser(data);

            toast.success("Registration successful!");
            navigate("/signin");
            console.log(response);


        } catch (error) {
            const message =
                error.response?.data?.detail || "Registration failed";

            toast.error(
                typeof message === "string"
                    ? message
                    : "Please check your registration details"
            );
        }
    };
    const fieldClass = (hasError) =>
        `w-full rounded-xl border bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-4 ${
            hasError
                ? "border-rose-300 focus:border-rose-400 focus:ring-rose-100"
                : "border-slate-200 focus:border-indigo-400 focus:ring-indigo-100"
        }`;

    return (
        <div className="min-h-dvh bg-[#f4f6fb] text-slate-800">
            <div className="mx-auto grid min-h-dvh max-w-6xl lg:grid-cols-2">
                <section className="hidden flex-col justify-between bg-slate-950 p-8 text-white lg:flex">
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
                        <p className="text-sm text-indigo-200">Start with a clean board</p>
                        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Create your workspace.</h1>
                        <p className="mt-4 max-w-sm text-sm leading-6 text-slate-300">
                            Add a name, username, and password. After that you can capture tasks and track what is done.
                        </p>
                    </div>

                    <p className="text-sm text-slate-400">One account keeps your todos together.</p>
                </section>

                <section className="flex items-center justify-center px-4 py-4 sm:px-8 [@media(max-height:700px)]:py-2">
                    <div className="w-full max-w-md">
                        <div className="mb-4 flex items-center gap-3 lg:hidden">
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

                        <form className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 [@media(max-height:700px)]:p-4" onSubmit={handleSubmit(onSubmit)}>
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Account</p>
                            <h1 className="mt-1 text-2xl font-semibold text-slate-900">Sign up</h1>
                            <p className="mt-1 text-sm text-slate-500">Create an account to open your todo dashboard.</p>

                            <div className="mt-4 space-y-3 [@media(max-height:700px)]:mt-3 [@media(max-height:700px)]:space-y-2.5">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="name">
                                        Name
                                    </label>
                                    <input
                                        id="name"
                                        className={fieldClass(errors.name)}
                                        type="text"
                                        placeholder="Enter your name"
                                        {...register("name")}
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="username">
                                        Username
                                    </label>
                                    <input
                                        id="username"
                                        className={fieldClass(errors.username)}
                                        type="text"
                                        placeholder="Choose a username"
                                        {...register("username")}
                                    />
                                    {errors.username && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.username.message}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="email">
                                        Email
                                    </label>
                                    <input
                                        id="email"
                                        className={fieldClass(errors.email)}
                                        type="email"
                                        placeholder="Enter your email"
                                        {...register("email")}
                                    />
                                    {errors.email && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="password">
                                        Password
                                    </label>
                                    <input
                                        id="password"
                                        className={fieldClass(errors.password)}
                                        type="password"
                                        placeholder="Create a password"
                                        {...register("password")}
                                    />
                                    {errors.password && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
                                    )}
                                </div>

                                <button
                                    className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                                    type="submit"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? "Creating account..." : "Sign up"}
                                </button>
                            </div>

                            <p className="mt-4 text-sm text-slate-500">
                                Already have an account?{" "}
                                <Link className="font-semibold text-indigo-600 hover:text-indigo-500" to="/signin">
                                    Sign in
                                </Link>
                            </p>
                        </form>
                    </div>
                </section>
            </div>
        </div>
    )
}

export default SignUp

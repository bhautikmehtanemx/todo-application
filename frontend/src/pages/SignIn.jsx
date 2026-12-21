import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../../services/api'
import { SignInSchema } from '../../schema/AuthSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'


const SignIn = () => {
    const navigate = useNavigate()

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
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

    return (
        <>
            <div className="auth-container">
                <div className="w-full max-w-xs">
                    <p className='text-lg text-center font-bold mb-2'>Sign In</p>
                    <form className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4" onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
                                Username
                            </label>
                            <input className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${errors.username?.message && "border-red-500"}`} type="text" placeholder="Enter your Username..." {...register("username")} />
                            <p className="text-red-500 text-xs italic">{errors.name?.message}</p>
                        </div>
                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                                Password
                            </label>
                            <input className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline ${errors.password?.message && "border-red-500"}`} type="password" placeholder="Enter Your Password" {...register("password")} />
                            <p className="text-red-500 text-xs italic">{errors.password?.message}</p>
                        </div>
                        <div className="flex items-center justify-between">
                            <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline" type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Sign in ...." : "Sign in"}
                            </button>

                        </div>
                        <div>
                            <p>
                                Already have an account?{" "}
                                <Link to="/signup">Sign Up</Link>
                            </p>
                        </div>
                    </form >
                </div >
            </div >
        </>
    )
}

export default SignIn

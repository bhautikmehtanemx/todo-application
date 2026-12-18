import React from 'react'
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SignUpSchema } from '../../schema/AuthSchema';
import { registerUser } from '../../services/api';
import { Link, useNavigate } from 'react-router-dom';

const SignUp = () => {
    const navigate = useNavigate();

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

            alert("Registration successful!");
            navigate("/signin");
            console.log(response);


        } catch (error) {
            const message =
                error.response?.data?.detail || "Registration failed";

            alert(
                typeof message === "string"
                    ? message
                    : "Please check your registration details"
            );
        }
    };
    return (
        <>
            <div className="auth-container">
                <div className="w-full max-w-xs">
                    <p className='text-lg text-center font-bold mb-2'>Sign Up</p>
                    <form className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4" onSubmit={handleSubmit(onSubmit)}>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
                                Name
                            </label>
                            <input className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${errors.name?.message && "border-red-500"}`} type="text" placeholder="Enter your Name..." {...register("name")} />
                            <p className="text-red-500 text-xs italic">{errors.name?.message}</p>
                        </div>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="username">
                                Username
                            </label>
                            <input className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${errors.username?.message && "border-red-500"}`} type="text" placeholder="Enter your Username..." {...register("username")} />
                            <p className="text-red-500 text-xs italic">{errors.username?.message}</p>
                        </div>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                                Email
                            </label>
                            <input className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline ${errors.email?.message && "border-red-500"}`} type="text" placeholder="Enter your Email..." {...register("email")} />
                            <p className="text-red-500 text-xs italic">{errors.email?.message}</p>
                        </div>
                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                                Password
                            </label>
                            <input className={`shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline ${errors.password?.message && "border-red-500"}`} type="password" placeholder="Enter Your password" {...register("password")} />
                            <p className="text-red-500 text-xs italic">{errors.password?.message}</p>
                        </div>
                        <div className="flex items-center justify-between">
                            <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline" type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Creating Account..." : "Sign Up"}
                            </button>

                        </div>
                        <div>
                            <p>
                                Already have an account?{" "}
                                <Link to="/signin">Sign In</Link>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </>
    )
}

export default SignUp

import { z } from 'zod';

// signup validation

export const SignUpSchema = z.object({
    name: z.string().min(3, "Name must be atleat 3 characters."),
    username: z.string().min(3, "Username must be atleat 3 characters."),
    email: z.email("Please enter valid email address"),
    password: z.string().min(8, "Password must be atleast 8 characters.")
})

// signin Validation

export const SignInSchema = z.object({
    username: z.string().min(1, "Username is required."),
    password: z.string().min(1, "Password is required.")
})


// todo schema
export const todoSchema = z.object({
    title: z.string().min(3, "Title must contain at least 3 characters").max(100, "Title cannot exceed 100 characters"),
    description: z.string().max(500, "Description cannot exceed 500 characters").optional().or(z.literal("")),
    is_completed: z.boolean().default(false)
});
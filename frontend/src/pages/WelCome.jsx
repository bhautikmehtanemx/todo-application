import { useNavigate } from "react-router-dom";
import { todoSchema } from "../../schema/AuthSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTodo, updateTodo, deleteTodo, getOneTodo, getTodo } from "../../services/api";
import { useEffect, useState } from "react";



const WelCome = () => {

    const [todos, setTodos] = useState([])
    const [apiError, setApiError] = useState("")
    const [editingTodo, setEditingTodo] = useState(null)
    const [loading, setLoading] = useState(true)

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(todoSchema),
        defaultValues: {
            title: "",
            description: "",
            is_completed: false
        }
    })

    const navigate = useNavigate();

    const username = localStorage.getItem("username");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");

        navigate("/signin");
    };


    const fetchTodos = async () => {
        try {
            setLoading(true)
            setApiError("");
            const response = await getTodo();
            // If backend returns a direct array
            setTodos(
                Array.isArray(response)
                    ? response
                    : response.todos || []
            );
            // setTodos(response)

        } catch (error) {
            setApiError(error.response?.data?.detail || "Failed to fetch todos")
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        fetchTodos()
    }, [])


    const onFormSubmit = async (data) => {
        try {
            setApiError("");
            if (editingTodo) {
                await updateTodo(editingTodo.id, data);
                alert("Todo updated successfully")
            } else {
                await createTodo(data);
                alert("Todo added successfully")
            }

            reset({ title: "", description: "", is_completed: false })
            setEditingTodo(null)
            await fetchTodos()


        } catch (error) {
            setApiError(error.response?.data?.detail || "something went wrong");
        };
    };

    const handleEdit = (todo) => {
        setEditingTodo(todo);

        reset({
            title: todo.title,
            description: todo.description || "",
            is_completed: todo.is_completed
        })
    }

    const handleDelete = async (todoId) => {
        if (!window.confirm("Are you sure you want to delete this todo?")) {
            return;
        }

        try {
            setApiError("")
            await deleteTodo(todoId)
            setTodos((prev) =>
                prev.filter((todo) => todo.id != todoId)
            );
            if (editingTodo?.id === todoId) {
                handleCancelEdit();
            }

        } catch (error) {
            setApiError(
                error.response?.data?.detail || "Failed to delete todo"
            );
        }
    }

    const handleCancelEdit = () => {
        setEditingTodo(null);

        reset({
            title: "",
            description: "",
            is_completed: false
        });
    };

    const completedTodos = todos.filter(
        (todo) => todo.is_completed
    ).length;

    const pendingTodos = todos.length - completedTodos;



    const handleToggleComplete = async (todo) => {
        try {
            setApiError("");

            const updatedTodo = {
                title: todo.title,
                description: todo.description,
                is_completed: !todo.is_completed
            };

            await updateTodo(todo.id, updatedTodo);

            await fetchTodos();

        } catch (error) {
            setApiError(
                error.response?.data?.detail ||
                "Failed to update todo status"
            );
        }
    };



    return (
        <div className="welcome-container">
            <p>You have successfully logged in.</p>
            <h1>Welcome, {username}!</h1>
            <button onClick={handleLogout}>
                Logout
            </button>
            <form className="w-full max-w-lg todo-form" onSubmit={handleSubmit(onFormSubmit)}>
                <div className="flex flex-wrap -mx-3">
                    <div className="w-full px-3 mb-2 md:mb-0">
                        <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" htmlFor="grid-first-name">
                            Title
                        </label>
                        <input className="appearance-none block w-full bg-gray-200 text-gray-700 border border-red-500 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white" type="text" placeholder="Title" {...register("title")} />
                        {errors.title && (<p className="text-red-500 text-xs italic">{errors.title.message}</p>)}
                    </div>
                </div>
                <div className="flex flex-wrap -mx-3 mb-6">
                    <div className="w-full px-3">
                        <label className="block uppercase tracking-wide text-gray-700 text-xs font-bold mb-2" for="grid-password">
                            Description
                        </label>
                        <textarea
                            className="peer h-full min-h-[100px] w-full resize-none rounded-[7px] border border-blue-gray-200 appearance-none block w-full bg-gray-200 text-gray-700 border border-red-500 rounded py-3 px-4 mb-3 leading-tight focus:outline-none focus:bg-white"
                            placeholder="Enter your Description..." {...register("description")} />
                        {errors.description && (<p className="text-gray-600 text-xs italic">{errors.description.message}</p>)}
                    </div>
                    {apiError && (
                        <p className="error">{apiError}</p>
                    )}
                </div>
                <div className="flex flex-wrap -mx-3 pt-6 px-3">
                    <button className="w-full form-submit" type="submit" disabled={isSubmitting}>{isSubmitting
                        ? "Please wait..."
                        : editingTodo
                            ? "Update Todo"
                            : "Add Todo"}</button>

                    {editingTodo && (
                        <button
                            type="button"
                            className="cancel-btn w-full form-submit"
                            onClick={handleCancelEdit}
                        >
                            Cancel
                        </button>
                    )}
                </div>

            </form>
            <div className="todo-list-section">
                <h2>All Todos</h2>

                {loading ? (
                    <p>Loading todos...</p>
                ) : todos.length === 0 ? (
                    <p>No todos found. Add your first todo!</p>
                ) : (
                    <div className="todo-list">

                        {todos.map((todo) => (
                            <div className="todo-card" key={todo.id}>

                                <div className="todo-content">
                                    <h3
                                        className={
                                            todo.is_completed ? "completed" : ""
                                        }
                                    >
                                        {todo.title}
                                    </h3>

                                    <p>{todo.description}</p>

                                    <label className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            checked={todo.is_completed}
                                            onChange={() => handleToggleComplete(todo)}
                                        />

                                        <span>Mark as Completed</span>
                                    </label>
                                </div>

                                <div className="todo-actions">
                                    <button
                                        onClick={() => handleEdit(todo)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-btn"
                                        onClick={() => handleDelete(todo.id)}
                                    >
                                        Delete
                                    </button>
                                </div>

                            </div>
                        ))}

                    </div>
                )}
            </div>

        </div>
    )
}

export default WelCome

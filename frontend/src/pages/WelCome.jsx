import { useNavigate } from "react-router-dom";
import { todoSchema } from "../../schema/AuthSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTodo, updateTodo, deleteTodo, getOneTodo, getTodo } from "../../services/api";
import { useEffect, useState } from "react";
import { useToast } from "../context/ToastContext";



const WelCome = () => {

    const [todos, setTodos] = useState([])
    const [apiError, setApiError] = useState("")
    const [editingTodo, setEditingTodo] = useState(null)
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState("all")

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(todoSchema),
        defaultValues: {
            title: "",
            description: "",
            is_completed: false
        }
    })

    const navigate = useNavigate();
    const toast = useToast();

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
                toast.success("Todo updated successfully")
            } else {
                await createTodo(data);
                toast.success("Todo added successfully")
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
            toast.success("Todo deleted successfully");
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
    const completionRate = todos.length
        ? Math.round((completedTodos / todos.length) * 100)
        : 0;

    const visibleTodos = todos.filter((todo) => {
        if (filter === "done") return todo.is_completed;
        if (filter === "open") return !todo.is_completed;
        return true;
    });

    const initials = (username || "U")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");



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
        <div className="min-h-screen bg-[#f4f6fb] text-slate-800">
            <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25">
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l3 3L22 4" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">Workspace</p>
                            <h1 className="text-lg font-semibold leading-tight text-slate-900">Todo Dashboard</h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold text-slate-900">{username || "User"}</p>
                            <p className="text-xs text-slate-500">Signed in</p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                            {initials}
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <section className="mb-8 overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl shadow-slate-900/10">
                    <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
                        <div>
                            <p className="text-sm text-indigo-200">Good to see you back</p>
                            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                                Welcome, {username || "there"}
                            </h2>
                            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                                Capture what needs doing, mark it complete, and keep the list tidy from one place.
                            </p>
                        </div>
                        <div>
                            <div className="mb-2 flex items-center justify-between text-sm">
                                <span className="text-slate-300">Completion</span>
                                <span className="font-semibold">{completionRate}%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-indigo-400 transition-all"
                                    style={{ width: `${completionRate}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mb-8 grid gap-4 sm:grid-cols-3">
                    {[
                        { label: "Total", value: todos.length, hint: "Everything on your list" },
                        { label: "Open", value: pendingTodos, hint: "Still waiting on you" },
                        { label: "Done", value: completedTodos, hint: "Finished tasks" },
                    ].map((stat) => (
                        <article key={stat.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{stat.label}</p>
                            <p className="mt-3 text-3xl font-semibold text-slate-900">{stat.value}</p>
                            <p className="mt-1 text-sm text-slate-500">{stat.hint}</p>
                        </article>
                    ))}
                </section>

                <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
                    <form
                        className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm"
                        onSubmit={handleSubmit(onFormSubmit)}
                    >
                        <div className="mb-5">
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
                                {editingTodo ? "Editing" : "New task"}
                            </p>
                            <h2 className="mt-1 text-xl font-semibold text-slate-900">
                                {editingTodo ? "Update this todo" : "Add a todo"}
                            </h2>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="todo-title">
                                    Title
                                </label>
                                <input
                                    id="todo-title"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                    type="text"
                                    placeholder="What needs to get done?"
                                    {...register("title")}
                                />
                                {errors.title && (
                                    <p className="mt-2 text-xs text-rose-600">{errors.title.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700" htmlFor="todo-description">
                                    Description
                                </label>
                                <textarea
                                    id="todo-description"
                                    className="min-h-28 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                    placeholder="Add a few details..."
                                    {...register("description")}
                                />
                                {errors.description && (
                                    <p className="mt-2 text-xs text-rose-600">{errors.description.message}</p>
                                )}
                            </div>

                            {apiError && (
                                <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{apiError}</p>
                            )}

                            <div className="flex flex-col gap-2 pt-1">
                                <button
                                    className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                                    type="submit"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting
                                        ? "Please wait..."
                                        : editingTodo
                                            ? "Update Todo"
                                            : "Add Todo"}
                                </button>

                                {editingTodo && (
                                    <button
                                        type="button"
                                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                        onClick={handleCancelEdit}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>

                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Board</p>
                                <h2 className="mt-1 text-xl font-semibold text-slate-900">Your todos</h2>
                            </div>
                            <div className="inline-flex rounded-full bg-slate-100 p-1">
                                {[
                                    { id: "all", label: "All" },
                                    { id: "open", label: "Open" },
                                    { id: "done", label: "Done" },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setFilter(item.id)}
                                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${filter === item.id
                                                ? "bg-white text-slate-900 shadow-sm"
                                                : "text-slate-500 hover:text-slate-800"
                                            }`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div className="space-y-3">
                                {[0, 1, 2].map((item) => (
                                    <div key={item} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                                ))}
                            </div>
                        ) : todos.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
                                <p className="text-base font-semibold text-slate-800">No todos yet</p>
                                <p className="mt-1 text-sm text-slate-500">Add your first todo from the form.</p>
                            </div>
                        ) : visibleTodos.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center">
                                <p className="text-base font-semibold text-slate-800">Nothing in this view</p>
                                <p className="mt-1 text-sm text-slate-500">Try another filter to see the rest of your list.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {visibleTodos.map((todo) => (
                                    <article
                                        key={todo.id}
                                        className={`rounded-2xl border p-4 transition ${todo.is_completed
                                                ? "border-emerald-100 bg-emerald-50/40"
                                                : "border-slate-200 bg-slate-50/70"
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <input
                                                type="checkbox"
                                                className="mt-1 h-4 w-4 rounded border-slate-300 accent-indigo-600"
                                                checked={todo.is_completed}
                                                onChange={() => handleToggleComplete(todo)}
                                                aria-label={todo.is_completed ? "Mark as open" : "Mark as completed"}
                                            />
                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className={`text-base font-semibold ${todo.is_completed ? "text-slate-400 line-through" : "text-slate-900"}`}>
                                                        {todo.title}
                                                    </h3>
                                                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${todo.is_completed
                                                            ? "bg-emerald-100 text-emerald-700"
                                                            : "bg-amber-100 text-amber-700"
                                                        }`}>
                                                        {todo.is_completed ? "Done" : "Open"}
                                                    </span>
                                                </div>
                                                {todo.description && (
                                                    <p className="mt-1 text-sm leading-6 text-slate-500">{todo.description}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-4 flex justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(todo)}
                                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-indigo-600"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(todo.id)}
                                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </div>
    )
}

export default WelCome

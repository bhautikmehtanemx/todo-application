import { useNavigate } from "react-router-dom";
import { todoSchema } from "../../schema/AuthSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTodo, updateTodo, deleteTodo, getOneTodo, getTodo } from "../../services/api";
import { useCallback, useEffect, useState } from "react";
import { useToast } from "../context/ToastContext";
import ConfirmDialog from "../components/ConfirmDialog";

const PAGE_SIZE = 10;

// Page numbers to display, collapsing long ranges with "…" markers.
function getPageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [
        ...new Set(
            [1, 2, currentPage - 1, currentPage, currentPage + 1, totalPages - 1, totalPages]
                .filter((p) => p >= 1 && p <= totalPages)
        ),
    ].sort((a, b) => a - b);

    const result = [];
    pages.forEach((p, i) => {
        if (i > 0 && p - pages[i - 1] > 1) result.push("ellipsis");
        result.push(p);
    });
    return result;
}



const WelCome = () => {

    const [todos, setTodos] = useState([])
    const [apiError, setApiError] = useState("")
    const [editingTodo, setEditingTodo] = useState(null)
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState("all")
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalItems, setTotalItems] = useState(0)
    const [stats, setStats] = useState({ total: 0, open: 0, done: 0 })
    const [todoToDelete, setTodoToDelete] = useState(null)
    const [isDeleting, setIsDeleting] = useState(false)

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


    const fetchTodos = useCallback(
        async ({ targetPage = page, targetFilter = filter } = {}) => {
            try {
                setLoading(true)
                setApiError("");
                const response = await getTodo({
                    page: targetPage,
                    limit: PAGE_SIZE,
                    status: targetFilter,
                });

                if (Array.isArray(response)) {
                    // Fallback if an older backend returns a plain array.
                    setTodos(response);
                    setTotalItems(response.length);
                    setTotalPages(1);
                    setStats({
                        total: response.length,
                        open: response.filter((todo) => !todo.is_completed).length,
                        done: response.filter((todo) => todo.is_completed).length,
                    });
                    return;
                }

                const items = response.items || response.todos || [];
                setTodos(items);
                setTotalItems(response.total ?? items.length);

                const pages = response.total_pages ?? 1;
                setTotalPages(pages);
                if (response.counts) {
                    setStats(response.counts);
                }

                // The current page may no longer exist after deletes/toggles.
                if (pages > 0 && targetPage > pages) {
                    setPage(pages);
                } else if (pages === 0 && targetPage !== 1) {
                    setPage(1);
                }
            } catch (error) {
                setApiError(error.response?.data?.detail || "Failed to fetch todos")
            } finally {
                setLoading(false)
            }
        },
        [filter, page]
    )

    useEffect(() => {
        fetchTodos()
    }, [fetchTodos])

    const handleFilterChange = (nextFilter) => {
        if (nextFilter === filter) return;
        setFilter(nextFilter);
        setPage(1);
    };


    const onFormSubmit = async (data) => {
        try {
            setApiError("");
            const wasEditing = Boolean(editingTodo);
            if (editingTodo) {
                await updateTodo(editingTodo.id, data);
                toast.success("Todo updated successfully")
            } else {
                await createTodo(data);
                toast.success("Todo added successfully")
                // Show the new (open) todo: jump to the first page of "All".
                setFilter("all");
                setPage(1);
            }

            reset({ title: "", description: "", is_completed: false })
            setEditingTodo(null)
            // If the state above didn't change, the effect won't refetch.
            if (!wasEditing && filter === "all" && page === 1) {
                await fetchTodos({ targetPage: 1, targetFilter: "all" });
            } else if (wasEditing) {
                await fetchTodos();
            }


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

    const handleDelete = async () => {
        if (!todoToDelete) return;

        try {
            setIsDeleting(true);
            setApiError("")
            await deleteTodo(todoToDelete.id)
            toast.success("Todo deleted successfully");
            if (editingTodo?.id === todoToDelete.id) {
                handleCancelEdit();
            }
            setTodoToDelete(null);
            // Refetch so the next item fills this page (or step back a page).
            if (todos.length === 1 && page > 1) {
                setPage(page - 1);
            } else {
                await fetchTodos();
            }

        } catch (error) {
            setApiError(
                error.response?.data?.detail || "Failed to delete todo"
            );
            setTodoToDelete(null);
        } finally {
            setIsDeleting(false);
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

    // Overall counts come from the API (current page/filter only has `todos`).
    const completedTodos = stats.done;
    const pendingTodos = stats.open;
    const completionRate = stats.total
        ? Math.round((completedTodos / stats.total) * 100)
        : 0;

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
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 sm:h-10 sm:w-10 sm:rounded-xl">
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l3 3L22 4" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                            </svg>
                        </div>
                        <div className="min-w-0">
                            <p className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 min-[400px]:block">Workspace</p>
                            <h1 className="truncate text-base font-semibold leading-tight text-slate-900 sm:text-lg">Todo Dashboard</h1>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <div className="hidden max-w-40 text-right sm:block">
                            <p className="truncate text-sm font-semibold text-slate-900">{username || "User"}</p>
                            <p className="text-xs text-slate-500">Signed in</p>
                        </div>
                        <div className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white min-[400px]:flex">
                            {initials}
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="whitespace-nowrap rounded-full border border-slate-200 bg-white px-3 py-2 text-[13px] font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 sm:px-4 sm:text-sm"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-6 sm:py-8">
                <section className="mb-6 overflow-hidden rounded-2xl bg-slate-950 text-white shadow-xl shadow-slate-900/10 sm:mb-8 sm:rounded-3xl">
                    <div className="grid gap-4 p-5 sm:gap-6 sm:p-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
                        <div className="min-w-0">
                            <p className="text-sm text-indigo-200">Good to see you back</p>
                            <h2 className="mt-2 break-words text-2xl font-semibold tracking-tight [overflow-wrap:anywhere] sm:text-4xl">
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

                <section className="mb-6 grid grid-cols-3 gap-2.5 sm:mb-8 sm:gap-4">
                    {[
                        { label: "Total", value: stats.total, hint: "Everything on your list" },
                        { label: "Open", value: pendingTodos, hint: "Still waiting on you" },
                        { label: "Done", value: completedTodos, hint: "Finished tasks" },
                    ].map((stat) => (
                        <article key={stat.label} className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm sm:rounded-2xl sm:p-5">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:text-xs">{stat.label}</p>
                            <p className="mt-1.5 text-2xl font-semibold text-slate-900 sm:mt-3 sm:text-3xl">{stat.value}</p>
                            <p className="mt-1 hidden text-sm text-slate-500 sm:block">{stat.hint}</p>
                        </article>
                    ))}
                </section>

                <section className="grid items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
                    <form
                        className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6"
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
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 sm:px-4 sm:py-3 sm:text-sm"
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
                                    className="min-h-24 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 sm:min-h-28 sm:px-4 sm:py-3 sm:text-sm"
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

                    <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6">
                        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">Board</p>
                                <h2 className="mt-1 text-xl font-semibold text-slate-900">Your todos</h2>
                            </div>
                            <div className="flex w-full rounded-full bg-slate-100 p-1 sm:w-auto sm:shrink-0" role="tablist" aria-label="Filter todos">
                                {[
                                    { id: "all", label: "All", count: stats.total },
                                    { id: "open", label: "Open", count: stats.open },
                                    { id: "done", label: "Done", count: stats.done },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={filter === item.id}
                                        onClick={() => handleFilterChange(item.id)}
                                        className={`flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-[13px] font-medium transition sm:min-h-0 sm:flex-none sm:px-4 sm:text-sm ${filter === item.id
                                            ? "bg-white text-slate-900 shadow-sm"
                                            : "text-slate-500 hover:text-slate-800"
                                            }`}
                                    >
                                        {item.label}
                                        <span className={`rounded-full px-1.5 py-px text-[11px] font-semibold leading-4 ${filter === item.id
                                            ? "bg-indigo-100 text-indigo-700"
                                            : "bg-slate-200/70 text-slate-500"
                                            }`}>
                                            {item.count}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading ? (
                            <div className="space-y-3">
                                {[0, 1, 2].map((item) => (
                                    <div key={item} className="h-16 animate-pulse rounded-2xl bg-slate-100" />
                                ))}
                            </div>
                        ) : stats.total === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center sm:px-6 sm:py-12">
                                <p className="text-base font-semibold text-slate-800">No todos yet</p>
                                <p className="mt-1 text-sm text-slate-500">Add your first todo from the form.</p>
                            </div>
                        ) : todos.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center sm:px-6 sm:py-12">
                                <p className="text-base font-semibold text-slate-800">Nothing in this view</p>
                                <p className="mt-1 text-sm text-slate-500">Try another filter to see the rest of your list.</p>
                            </div>
                        ) : (
                            <>
                                <div className="grid gap-4">
                                {todos.map((todo) => (
                                    <article
                                        key={todo.id}
                                        className={`min-w-0 rounded-2xl border p-3.5 transition sm:p-4 ${todo.is_completed
                                                ? "border-emerald-100 bg-emerald-50/40"
                                                : "border-slate-200 bg-slate-50/70"
                                            }`}
                                    >
                                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 sm:flex-nowrap sm:gap-3">
                                        <input
                                            type="checkbox"
                                            className="h-5 w-5 shrink-0 rounded border-slate-300 accent-indigo-600 sm:h-4 sm:w-4"
                                            checked={todo.is_completed}
                                            onChange={() => handleToggleComplete(todo)}
                                            aria-label={todo.is_completed ? "Mark as open" : "Mark as completed"}
                                        />
                                        <div className="flex min-w-0 flex-1 items-center gap-2">
                                            <h3
                                                title={todo.title}
                                                className={`truncate text-base font-semibold ${todo.is_completed ? "text-slate-400 line-through" : "text-slate-900"}`}
                                            >
                                                {todo.title}
                                            </h3>
                                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${todo.is_completed
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-amber-100 text-amber-700"
                                                }`}>
                                                {todo.is_completed ? "Done" : "Open"}
                                            </span>
                                        </div>

                                        <div className="flex w-full shrink-0 items-center gap-1.5 pl-8 sm:w-auto sm:gap-2 sm:pl-0">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(todo)}
                                                className="min-h-9 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-indigo-600 sm:min-h-0 sm:border-0 sm:bg-transparent sm:px-3"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setTodoToDelete(todo)}
                                                className="min-h-9 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 sm:min-h-0 sm:border-0 sm:bg-transparent sm:px-3"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                        </div>

                                        {todo.description && (
                                            <p className="mt-2 break-words pl-8 text-sm leading-6 text-slate-500 [overflow-wrap:anywhere] sm:pl-7">
                                                {todo.description}
                                            </p>
                                        )}
                                    </article>
                                ))}
                            </div>

                            {totalPages > 1 && (
                                <nav
                                    aria-label="Todo pages"
                                    className="mt-6 flex flex-col items-center gap-3 border-t border-slate-100 pt-4 text-center sm:flex-row sm:justify-between sm:text-left"
                                >
                                    <p className="text-xs text-slate-500">
                                        Showing{" "}
                                        <span className="font-semibold text-slate-700">
                                            {(page - 1) * PAGE_SIZE + 1}–{(page - 1) * PAGE_SIZE + todos.length}
                                        </span>{" "}
                                        of{" "}
                                        <span className="font-semibold text-slate-700">{totalItems}</span>{" "}
                                        todos
                                    </p>

                                    <div className="flex max-w-full flex-wrap items-center justify-center gap-1 sm:flex-nowrap sm:justify-end">
                                        <button
                                            type="button"
                                            aria-label="Previous page"
                                            disabled={page <= 1 || loading}
                                            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                                            className="min-h-9 shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
                                        >
                                            Prev
                                        </button>

                                        {getPageNumbers(page, totalPages).map((pageNumber, index) =>
                                            pageNumber === "ellipsis" ? (
                                                <span key={`ellipsis-${index}`} className="px-1 text-sm text-slate-400" aria-hidden="true">
                                                    …
                                                </span>
                                            ) : (
                                                <button
                                                    key={pageNumber}
                                                    type="button"
                                                    aria-label={`Go to page ${pageNumber}`}
                                                    aria-current={pageNumber === page ? "page" : undefined}
                                                    disabled={loading}
                                                    onClick={() => setPage(pageNumber)}
                                                    className={`min-h-9 min-w-9 shrink-0 rounded-lg px-2 py-1.5 text-sm font-medium transition ${pageNumber === page
                                                            ? "bg-indigo-600 text-white shadow-sm"
                                                            : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                                                        } disabled:cursor-not-allowed disabled:opacity-40`}
                                                >
                                                    {pageNumber}
                                                </button>
                                            )
                                        )}

                                        <button
                                            type="button"
                                            aria-label="Next page"
                                            disabled={page >= totalPages || loading}
                                            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                                            className="min-h-9 shrink-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:px-3"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </nav>
                            )}
                            </>
                        )}
                    </div>
                </section>
            </main>

            <ConfirmDialog
                open={Boolean(todoToDelete)}
                title="Delete todo?"
                message={
                    todoToDelete ? (
                        <>
                            Are you sure you want to delete{" "}
                            <span className="font-semibold text-slate-800">
                                “{todoToDelete.title}”
                            </span>
                            ? This action cannot be undone.
                        </>
                    ) : (
                        ""
                    )
                }
                confirmLabel="Delete"
                cancelLabel="Cancel"
                isConfirming={isDeleting}
                onConfirm={handleDelete}
                onCancel={() => setTodoToDelete(null)}
            />
        </div>
    )
}

export default WelCome

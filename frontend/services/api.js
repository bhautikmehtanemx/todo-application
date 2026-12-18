import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token")

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config;
})
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("username");
            window.location.href = "/signin";
        }

        return Promise.reject(error);
    }
);

// SignUp API
export const registerUser = async (userData) => {
    const response = await api.post("/user/register", userData);
    return response.data;
};

// SignIn API
export const loginUser = async (loginData) => {
    const response = await api.post("/user/login", loginData);
    return response.data;
};

// all todo APIS

export const createTodo = async (todoData) => {
    const response = await api.post("/todos/create", todoData);
    return response.data;
};

export const getTodo = async () => {
    const response = await api.get("/todos/all");
    return response.data;
};

export const getOneTodo = async (todoId) => {
    const response = await api.get(`/todos/one_todo/${todoId}`);
    return response.data;
};

export const updateTodo = async (todoId, todoData) => {
    const response = await api.put(`/todos/update_todo/${todoId}`, todoData);
    return response.data;
};
export const deleteTodo = async (todoId) => {
    const response = await api.delete(`/todos/delete_todo/${todoId}`);
    return response.data;
};


export default api
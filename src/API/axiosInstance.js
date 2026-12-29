import axios from 'axios'


const axiosInstance = axios.create({
    // baseURL: 'http://localhost:3000',
    baseURL: 'https://mern-civycle-server.onrender.com/',
    timeout: 10000
})


// REQUEST INTERCEPTOR
// Automatically attach JWT token to API requests
axiosInstance.interceptors.request.use(

    (config) => {

        const token = sessionStorage.getItem('token') || localStorage.getItem('token')

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config

    },
    (error) => {
        return Promise.reject(error)
    }

)


// RESPONSE INTERCEPTOR
// Handle API responses and errors
axiosInstance.interceptors.response.use(

    (response) => {

        console.log("Message Received!!!")
        return response

    },

    (error) => {

        if (error.response) {

            const status = error.response.status

            if (status === 401) {
                console.log("Unauthorized Access - Please Login")
            }
            else if (status === 403) {
                console.log("Forbidden - You don't have permission")
            }
            else if (status === 404) {
                console.log("API Not Found")
            }
            else if (status === 500) {
                console.log("Server Error!!!")
            }

        }
        else if (error.request) {

            console.log("No response received from the server")

        }
        else {

            console.log("Request Error:", error.message)

        }

        // Always reject the error so the calling API
        // function can handle it inside its catch block
        return Promise.reject(error)

    }

)


export default axiosInstance

import { useState } from 'react';
import axios from 'axios';

// API 設定
const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function Login(
    getProducts,
    setIsAuth
) {
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });

    const handleInputChange = (e) => {
    const { name, value } = e.target
    //console.log(name, value);
    setFormData((preData) => ({
        ...preData,
        [name]: value,
    }));
    };

    const onSubmit = async (e) => {
        try{
            e.preventDefault();
            const response = await axios.post(`${API_BASE}/admin/signin`,formData);
            console.log(response.data);
            const { token, expired } = response.data;
            document.cookie = `hexToken=${token};expires=${new Date(expired)};`;
            axios.defaults.headers.common['Authorization'] = token;

            getProducts();
            setIsAuth(true);


        } catch (error) {
            setIsAuth(false);
            console.log(error.response );
        }
        }
    return(
        <div className='container login'>
            <h1>請先登入</h1>
            <form className="form-floating" onSubmit={(e) => onSubmit(e)}> 
            <div className="form-floating mb-3">
                <input 
                type="email" 
                className="form-control" 
                name="username" 
                placeholder="name@product.com"
                value={formData.username}
                onChange={(e) => handleInputChange(e)}
                />
                <label htmlFor="username">Email address</label>
            </div>
            <div className="form-floating">
                <input 
                type="password" 
                className="form-control" 
                name="password" 
                placeholder="Password"
                value={formData.password}
                onChange={(e) => handleInputChange(e)}
                />
                <label htmlFor="password">Password</label>
            </div>
            <button type="submit" className="btn btn-primary w-100 mt-2">
                登入
            </button>
            </form>
        </div>

    )
}

export default Login
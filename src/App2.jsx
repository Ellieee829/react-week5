import { useEffect, useState, useRef } from 'react'
import axios from "axios";
import * as bootstrap from "bootstrap";
import "./assets/style.css";
import ProductModel from './components/ProductModel';
import Pagination from './components/Pagination';
import Login from './views/Login';

// API 設定
const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

const INITIAL_TEMPLATE_DATA = {
  id: "",
  title: "",
  category: "",
  origin_price: "",
  price: "",
  unit: "",
  description: "",
  content: "",
  is_enabled: false,
  imageUrl: "",
  imagesUrl: [],
  size:"",
};

function App() {
  
  const [isAuth, setIsAuth] = useState(false);

  const [products,setProducts] = useState([]);
// 產品表單資料模板
  const [templateProduct, setTemplateProduct] = useState(INITIAL_TEMPLATE_DATA);
  const [modalType, setModalType] = useState(""); // create or edit
  const [pagination, setPagination] = useState({});


  const productModalRef = useRef(null);

  

  const handleModelInputChange = (e) => {
    const { name, value, checked, type } = e.target
    //console.log(name, value);
    setTemplateProduct((preData) => ({
      ...preData,
      [name]: type === "checkbox" ? checked : value,
      
    }));
  };

  
  const getProducts = async (page = 1) => {
    try {
      const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products?page=${page}`);
      console.log(response);
      setProducts(response.data.products);
      setPagination(response.data.pagination);
    } catch (error) {
      console.log(error.response);
    }
  }


  

  useEffect(() => {
    const token = document.cookie
      .split("; ")
      .find((row) => row.startsWith("hexToken="))
      ?.split("=")[1];
      axios.defaults.headers.common['Authorization'] = token;
      if(token){
        axios.defaults.headers.common['Authorization'] = token;
      }

      productModalRef.current = new bootstrap.Modal('#productModal', {
        keyboard: false,
      });
      const checkLogin = async () => {
      try {
        const response = await axios.post(`${API_BASE}/api/user/check`);
        console.log(response.data);
        setIsAuth(true);
        getProducts();
      } catch (error) {
        console.log(error.response);
      }
    };

  checkLogin();
  },[]);

  const openModal = (type , product) => {
    // console.log(product);
    setModalType(type);
    setTemplateProduct((pre) =>({
      ...INITIAL_TEMPLATE_DATA,
      ...product,
    }));
    productModalRef.current.show();
  }
  
  const closeModal = () => {
    productModalRef.current.hide();
  }

  return (
    <>
    {
    !isAuth ? (
      <Login getProducts={getProducts} setIsAuth={setIsAuth}/>
    ) : ( 
        <div className="container">
          <h2>產品列表</h2>
          <div className="text-end mt-4">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openModal("create", INITIAL_TEMPLATE_DATA)}>
              建立新的產品
            </button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>分類</th>
                <th>產品名稱</th>
                <th>原價</th>
                <th>售價</th>
                <th>是否啟用</th>
                <th>編輯</th>
              </tr>
            </thead>
            <tbody>
              {products.map((item) => (
                <tr key={item.id}>
                  <td>{item.category}</td>
                  <td>{item.title}</td>
                  <td>{item.origin_price}</td>
                  <td>{item.price}</td>
                  <td className={`${item.is_enabled ? "text-success" : "text-danger"}`}>{item.is_enabled ? "啟用" : "未啟用"}</td>
                  <td>
                    <div className="btn-group" role="group" aria-label="Basic product">
                    <button type="button" className="btn btn-outline-primary btn-sm" 
                    onClick={()=> openModal('edit',item)}>
                      編輯
                    </button>
                    <button type="button" className="btn btn-outline-danger btn-sm"
                    onClick={() => openModal("delete", item)}>
                      刪除
                    </button>
                  </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        <Pagination pagination={pagination} onChangePage={getProducts}/>
      </div>
    )
    }

    <ProductModel 
    modalType={modalType}
    templateProduct={templateProduct}
    getProducts={getProducts}
    closeModal={closeModal}/>

    </>
    
  );
}

export default App;

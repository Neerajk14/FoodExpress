import {createContext,useState,useContext} from 'react'

const AuthContext = createContext(null);

import {loginUser} from '../services/authService'

export function AuthProvider({children}) {

 const [auth, setAuth] = useState( ()=> {
    const savedAuth =sessionStorage.getItem('auth');
    return savedAuth ? JSON.parse(savedAuth) : null;
});
const login =async (credentials) => {
    const response = await loginUser(credentials);

    const authData ={
        token:response.token,
        user:response.user
    }
    sessionStorage.setItem('auth', JSON.stringify(authData));
    setAuth(authData);
    return response;
}
   const logout = () => {
    sessionStorage.removeItem("auth");
    setAuth(null);
  };
 
 return (
  <AuthContext.Provider value={{user: auth?.user, token: auth?.token, login, logout,isAuthenticated: !!auth?.token}}>
   {children}
  </AuthContext.Provider>
 )
}

export function useAuth() {
 return useContext(AuthContext);
}
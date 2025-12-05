import { useState, useEffect, useMemo, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import { Search,  ShoppingCart, UserCircle } from 'lucide-react';
import ProductCard from './components/ProductCard';
import CategoryFilter from './components/CategoryFilter';
import Cart from './components/Cart';
import AuthModal from './components/AuthModal';
import ImageModal from './components/ImageModal';
import { supabase } from './lib/supabase';
import UsuariosAdmin from './components/UsuariosAdmin';
import RegisterPage from './components/RegisterPage';
import ProfileEditor from './components/ProfileEditor';
import OrderDashboard from './components/OrderDashboard';
import { sendEmail } from './lib/sendemail';
import ConfirmOrder from './components/ConfirmOrder';
import ResetPasswordPage from './components/ResetPasswordPage';


function App() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState('all');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartBump, setCartBump] = useState(false);
  // toast managed via react-hot-toast
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [inputValue, setInputValue] = useState('');
  const [showSearch, setShowSearch] = useState(true);
  const lastScrollY = useRef(window.scrollY);

  // Version check to avoid stale cached JS: fetch /version.txt with no-store
  useEffect(() => {
    let currentVersion = null;
    let stopped = false;

    const checkVersion = async () => {
      try {
        // fetch without cache; add timestamp to avoid any intermediary caching
        const res = await fetch('/version.txt?ts=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) return;
        const serverVersion = (await res.text()).trim();
        if (currentVersion && serverVersion && serverVersion !== currentVersion) {
          // notify and reload to ensure new JS executes
          toast.success('Nueva versión disponible. Actualizando...');
          // small delay so user sees toast
          setTimeout(() => {
            try { window.location.reload(); } catch (e) { window.location.href = window.location.href; }
          }, 1000);
        }
        currentVersion = serverVersion;
      } catch (err) {
        // ignore network errors — check again later
        console.error('Version check failed', err);
      }
    };

    // initial check
    checkVersion();
    // check periodically and on window focus
    const intervalId = setInterval(checkVersion, 30_000);
    const onFocus = () => { checkVersion(); };
    window.addEventListener('focus', onFocus);

    return () => {
      stopped = true;
      clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const prevCountRef = useRef(0);
  const bumpTimeoutRef = useRef(null);

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  // Estado para el tipo de usuario
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY < lastScrollY.current) {
        setShowSearch(true); // Scroll up: mostrar búsqueda
      // } else if (window.scrollY > lastScrollY.current) {
      //   setShowSearch(false); // Scroll down: ocultar búsqueda
      }
      lastScrollY.current = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);



  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (_event === 'PASSWORD_RECOVERY') {
         setView('resetPassword');
      } else {
      setUser(session?.user ?? null);
    };
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    if (user) {
      fetchUserType();
      fetchCartItems();
    }
  }, [user, userType]);

  useEffect(() => {

    fetchUserType();
  }, [userType]);

  
const fetchUserType = async () => {
      if (user) {
        const { data, error } = await supabase
          .from('usuarios')
          .select('tipo_usuario')
          .eq('auth_user_id', user.id)
          .maybeSingle();
        if (!error && data) setUserType(data.tipo_usuario);
        else setUserType(null);
      } else {
        setUserType(null);
      }
    };
  const fetchProducts = async () => {
    try {
      const { data: articulosData, error: articuloserror } = await supabase
        .from('articulos')
        .select('*');
      if (articuloserror) throw articuloserror;
      const { data: imagenesData, error: imagenesError } = await supabase
          .from('imagenes')
          .select('*');
      if (imagenesError) throw imagenesError;
      const articulosConImagenes = articulosData.map(articulo => ({
        ...articulo,
        imagenes: imagenesData.filter(img => img.articuloid === articulo.id)
      }));
      setProducts(articulosConImagenes);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('departamentos')
        .select('*');
      
      if (error) throw error;
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

 // Constants for user types to improve maintainability
 const USER_TYPES = {
   MASTER: 'master',
   MAYORISTA: 'mayorista',
   DETAL: 'detal' // Assuming default is detal
 };

 const fetchCartItems = async () => {
   // Early return if user or userType is not available to prevent unnecessary API calls
   if (!user || !userType) {
     setCartItems([]);
     return;
   }

   try {
     // First, find the draft pedido
     const { data: pedidoData, error: pedidoError } = await supabase
       .from('pedidos')
       .select('id')
       .eq('user_id', user.id)
       .eq('estado', 'borrador')
       .maybeSingle();

     if (pedidoError) {
       throw pedidoError;
     }

     if (!pedidoData) {
       setCartItems([]);
       return;
     }

     const pedidoId = pedidoData.id;

     // Now query pedido_items with joins
     const selectQuery = `
       cantidad,
       precio_unitario,
       articulos (
         id,
         codigo,
         nombre,
         preciodetal,
         preciomayor,
         imagenes (
           url
         )
       )
     `;
     const { data, error } = await supabase
       .from('pedido_items')
       .select(selectQuery)
       .eq('pedido_id', pedidoId);

     if (error) throw error;

     // Handle case where no data is returned
     if (!data || data.length === 0) {
       setCartItems([]);
       return;
     }

     // Map data with stored precio_unitario
     const mappedItems = data.map(item => ({
       ...item.articulos,
       price: item.precio_unitario, // Use the stored precio_unitario
       quantity: item.cantidad
     }));

     setCartItems(mappedItems);
   } catch (error) {
     console.error('Error fetching cart items:', error);
     // Set empty cart on error to ensure UI consistency
     setCartItems([]);
     // Optionally show user-friendly error message
     toast.error('Error al cargar el carrito. Inténtalo de nuevo.');
   }
 };

 const filteredProducts = useMemo(() => {
  // Si el usuario usa '*', separamos las palabras
  if (searchTerm.includes('*')) {
    const [startWord, ...rest] = searchTerm.split('*').map(w => w.trim().toLowerCase());
    return products.filter(product => {
      const nombre = product.nombre.toLowerCase();
      // El nombre debe empezar por startWord y contener todas las demás palabras
      return (
        nombre.startsWith(startWord) &&
        rest.every(word => nombre.includes(word))
      );
    });
  } else {
    // Búsqueda normal
  return products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.departamentoid === selectedCategory;
    const matchesSearch = product.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesView =
      view === 'all' ? true :
      view === 'bestSellers' ? product.best_seller :
      view === 'recentlySold' ? product.recently_sold : true;
    return matchesCategory && matchesSearch && matchesView;
  });
  }
}, [products, selectedCategory, searchTerm, view]);
 
const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const totalItems = useMemo(() => cartItems.reduce((s, i) => s + (i.quantity || 0), 0), [cartItems]);

  useEffect(() => {
    if (prevCountRef.current !== totalItems) {
      // animate when count changes after initial load
      if (prevCountRef.current !== 0 || totalItems !== 0) {
        setCartBump(true);
        clearTimeout(bumpTimeoutRef.current);
        bumpTimeoutRef.current = setTimeout(() => setCartBump(false), 450);
      }
      prevCountRef.current = totalItems;
    }
    return () => clearTimeout(bumpTimeoutRef.current);
  }, [totalItems]);

  const handleAddToCart = async (product) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    try {

      // Determine price based on user type
      const isWholesale = userType === USER_TYPES.MASTER || userType === USER_TYPES.MAYORISTA;
      const precioUnitario = isWholesale ? product.preciomayor : product.preciodetal;

      // Find or create draft pedido
      let { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos')
        .select('id')
        .eq('user_id', user.id)
        .eq('estado', 'borrador')
        .maybeSingle(); // Changed to maybeSingle to handle no rows gracefully

      if (pedidoError) {
        console.error('Error querying pedido:', pedidoError);
        throw pedidoError;
      }

      if (!pedidoData) {
        const { data: newPedido, error: insertError } = await supabase
          .from('pedidos')
          .insert({
            user_id: user.id,
            estado: 'borrador'
          })
          .select('id')
          .single();

        if (insertError) {
          console.error('Error creating new pedido:', insertError);
          throw insertError;
        }
        pedidoData = newPedido;
        console.log('New pedido created:', pedidoData);
      } else {
        console.log('Existing draft pedido found:', pedidoData);
      }

      const pedidoId = pedidoData.id;

      // Check if item already exists in pedido_items
      const { data: existingItem } = await supabase
        .from('pedido_items')
        .select('cantidad')
        .eq('pedido_id', pedidoId)
        .eq('articuloid', product.id)
        .maybeSingle();

      if (existingItem) {
        const { error } = await supabase
          .from('pedido_items')
          .update({ cantidad: existingItem.cantidad + 1 })
          .eq('pedido_id', pedidoId)
          .eq('articuloid', product.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('pedido_items')
          .insert({
            pedido_id: pedidoId,
            articuloid: product.id,
            cantidad: 1,
            precio_unitario: precioUnitario
          });

        if (error) throw error;
      }

      await fetchCartItems();
      setIsCartOpen(true);
      // Mostrar toast de confirmación usando react-hot-toast
      toast.success(`${product.nombre} añadido al carrito.`);
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  };

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      // Find the draft pedido
      const { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos')
        .select('id')
        .eq('user_id', user.id)
        .eq('estado', 'borrador')
        .maybeSingle();

      if (pedidoError) throw pedidoError;

      if (!pedidoData) {
        alert('No hay pedido en borrador para procesar.');
        return;
      }

      const { error } = await supabase
        .from('pedido_items')
        .update({ cantidad: newQuantity })
        .eq('pedido_id', pedidoData.id)
        .eq('articuloid', productId);

      if (error) throw error;
      await fetchCartItems();
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const handleRemoveFromCart = async (productId) => {
    try {
      // Find the draft pedido
      const { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos')
        .select('id')
        .eq('user_id', user.id)
        .eq('estado', 'borrador')
        .maybeSingle();

      if (pedidoError) throw pedidoError;

      if (!pedidoData) {
        console.error('No draft pedido found for remove item');
        return;
      }

      const { error } = await supabase
        .from('pedido_items')
        .delete()
        .eq('pedido_id', pedidoData.id)
        .eq('articuloid', productId);

      if (error) throw error;
      await fetchCartItems();
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const handleConfirmOrder = async () => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    try {
      // Find the draft pedido
      const { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos')
        .select('id')
        .eq('user_id', user.id)
        .eq('estado', 'borrador')
        .maybeSingle();

      if (pedidoError) throw pedidoError;

      if (!pedidoData) {
        console.error('No draft pedido found for update quantity');
        return;
      }

      // Update pedido status to 'pendiente'
      const { error: updateError } = await supabase
        .from('pedidos')
        .update({ estado: 'pendiente' })
        .eq('id', pedidoData.id);

      if (updateError) throw updateError;

      // Get order details for email
      const { data: orderDetails, error: detailsError } = await supabase
        .from('pedido_items')
        .select(`
          cantidad,
          precio_unitario,
          articulos (
            codigo,
            nombre
          )
        `)
        .eq('pedido_id', pedidoData.id);

      if (detailsError) throw detailsError;

      // Calculate total
      const total = orderDetails.reduce((sum, item) => sum + item.precio_unitario * item.cantidad, 0);
      // Prepare Email Subject
      const pedidoIdFormatted = String(pedidoData.id).split('-')[0].toUpperCase();
      console.log('Preparing email for pedido ID:', pedidoIdFormatted);
      // Fetch additional user info (razon_social, telefono) from usuarios table
      let razonSocial = null;
      let telefonoUsuario = null;
      try {
        const { data: usuarioData, error: usuarioError } = await supabase
          .from('usuarios')
          .select('razon_social, telefono')
          .eq('auth_user_id', user.id)
          .maybeSingle();
        if (!usuarioError && usuarioData) {
          razonSocial = usuarioData.razon_social || null;
          telefonoUsuario = usuarioData.telefono || null;
        }
      } catch (err) {
        console.error('Error fetching usuario details:', err);
      }

      const subjectName = razonSocial || user.email;
      const emailSubject = `Nuevo pedido de ${subjectName} - Nro: ${pedidoIdFormatted}`;
      // Prepare email content
      const emailContent = `
Nuevo pedido pendiente:

Cliente: ${subjectName}
Correro: ${user.email}
Nro del pedido: ${pedidoIdFormatted}
Teléfono: ${telefonoUsuario || 'No registrado'}

Productos:
${orderDetails.map(item => `- ${item.articulos.nombre} (${item.articulos.codigo}): ${item.cantidad} x $${item.precio_unitario.toFixed(2)} = $${(item.precio_unitario * item.cantidad).toFixed(2)}`).join('\n')}

Total: $${total.toFixed(2)}
      `;
  // Await sendEmail so any errors are caught by the surrounding try/catch
  await sendEmail(emailSubject, emailContent);
  // Notify user
    toast.success(`Pedido enviado exitosamente. Total: $${total.toFixed(2)}`);

      // Clear cart and close modal
      setCartItems([]);
      setIsCartOpen(false);

      // Refresh cart items (should be empty now)
      await fetchCartItems();

      // Volver al catálogo principal y resetear filtros para mostrar todos los productos
      setView('all');
      setSelectedCategory('all');
      setSearchTerm('');
      setCurrentPage(1);

    } catch (error) {
      console.error('Error processing checkout:', error);
      alert('Error al procesar el pedido. Inténtalo de nuevo.');
    }
  };

  const handleLogin = async (credentials) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      });

      if (error) throw error;
      
      // Si el login es exitoso, cerramos el modal y no devolvemos error.
      setIsAuthOpen(false);
      return null; 
    } catch (error) {
      console.error('Error logging in:', error);
      // Devolvemos el objeto de error para que el modal lo maneje.
      return error;
    }
  };

  const handleRegister = async (userData) => {
    try {
      const { error } = await supabase.auth.signUp({
        email: userData.email,
        password: userData.password,
        options: {
          data: {
            name: userData.name
          }
        }
      });

      if (error) throw error;
      setIsAuthOpen(false);
      toast.success('Registro exitoso. Ya puedes iniciar sesión.');
    } catch (error) {
      console.error('Error registering:', error);
      alert('Error al registrarse: ' + error.message);
    }
  };

  const handleOrder = (product) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    const message = `Hola, me interesa el producto ${product.nombre} \n Precio al detal:  $${product.preciodetal} \n Precio por mayor: $${product.preciomayor} \n Solicitado por: ${user.email} \n \n Link: https://vasconsultores.com.ve/`;
    const whatsappUrl = `https://wa.me/584245581550?text=${encodeURIComponent(message)}`;
    const mailtoUrl = `mailto:moisesbuniak@gmail.com?subject=Orden de ${product.description}&body=${encodeURIComponent(message)}`;

    const orderModal = document.createElement('div');
    orderModal.innerHTML = `
      <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-lg p-6 max-w-sm w-full">
          <h3 class="text-lg font-semibold mb-4">¿Cómo deseas realizar tu pedido?</h3>
          <div class="space-y-3">
            <a href="${whatsappUrl}" target="_blank" class="flex items-center justify-center gap-2 w-full bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600">
              <span>WhatsApp</span>
            </a>
            <a href="${mailtoUrl}" class="flex items-center justify-center gap-2 w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600">
              <span>Correo</span>
            </a>
            <button class="w-full border border-gray-300 py-2 px-4 rounded-md hover:bg-gray-100" onclick="this.parentElement.parentElement.parentElement.remove()">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(orderModal);
  };

  const openImageModal = (image) => {
    setSelectedImage(image);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setSelectedImage(null);
  };

  // Carrusel
  const carouselImages = [
    '/assets/images/carrusel1.png',
    '/assets/images/carrusel2.png',
    '/assets/images/carrusel3.png',
  ];
  const [carouselIndex, setCarouselIndex] = useState(0);
  const carouselInterval = useRef(null);

  useEffect(() => {
    // Loop infinito automático
    carouselInterval.current = setInterval(() => {
      setCarouselIndex(idx => (idx + 1) % carouselImages.length);
    }, 3500);
    return () => clearInterval(carouselInterval.current);
  }, []);

  const handlePrev = () => {
    setCarouselIndex(idx => (idx - 1 + carouselImages.length) % carouselImages.length);
    clearInterval(carouselInterval.current);
    carouselInterval.current = setInterval(() => {
      setCarouselIndex(idx => (idx + 1) % carouselImages.length);
    }, 3500);
  };
  const handleNext = () => {
    setCarouselIndex(idx => (idx + 1) % carouselImages.length);
    clearInterval(carouselInterval.current);
    carouselInterval.current = setInterval(() => {
      setCarouselIndex(idx => (idx + 1) % carouselImages.length);
    }, 3500);
  };

  // Determinar si mostrar el carrusel
  const showCarousel = (selectedCategory === 'all' && !searchTerm && view === 'all');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent"></div>
      </div>
    );
  }
 
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-stone-800 shadow-sm sticky top-0 z-40 border-b-4 border-green-500">
    <div className="max-w-7xl mx-auto px-4 py-4">
      <div className="flex items-center justify-between gap-4">
        {/* Logo a la izquierda, tamaño responsive */}
        <img src='/assets/images/logo.png' alt='logo' className='h-24 w-42 md:h-36 md:w-42 mr-4' />
        
        {/* Buscador en el centro SOLO en desktop */}
        <div className="hidden md:flex flex-1 justify-center">
          <div className="relative w-full max-w-lg">
            <input
              type="text"
              placeholder="Buscar productos..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') setSearchTerm(inputValue);
              }}
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              type="button"
              onClick={() => setSearchTerm(inputValue)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-green-500 bg-gray-200 rounded-full p-2"
              aria-label="Buscar"
            >
              <Search className="w-5 h-5" />
            </button>
            {inputValue && (
              <button
                type="button"
                onClick={() => { setInputValue(''); setSearchTerm(''); }}
                className="absolute right-14 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-green-500"
                aria-label="Limpiar búsqueda"
              >
                ×
              </button>
            )}
          </div>
        </div>
        
        {/* Espacio vacío para empujar el logo a la izquierda y el buscador al centro */}
        <div className="w-24 md:w-42"></div>
      </div>

      {/* Toolbar secundario debajo del logo */}
      <div className="flex items-center justify-end gap-4 mt-2">
        {/* Botón de carrito */}
        <div className="relative">
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-full text-white hover:text-gray-800"
            aria-label="Abrir carrito"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartItems.length > 0 && (
              <span className={"ml-1 inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium rounded-full bg-red-600 text-white " + (cartBump ? 'animate-badge-bump' : '')}>{cartItems.reduce((s,i)=>s+i.quantity,0)}</span>
            )}
          </button>
        </div>

        {/* Botón de usuario y menú desplegable */}
        <div className="relative" ref={profileMenuRef}>
          {user ? (
            <button
              onClick={() => setIsProfileMenuOpen(prev => !prev)}
              className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-full text-white hover:text-gray-800"
            >
              <UserCircle className="w-6 h-6" />
              <span>{user.email}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-full text-white hover:text-gray-800"
            >
              <UserCircle className="w-6 h-6" />
              <span>Ingresar</span>
            </button>
          )}

          {isProfileMenuOpen && user && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 text-gray-800">
              <button
                onClick={() => {
                  setView('profile');
                  setIsProfileMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
              >
                Mi Perfil
              </button>
              {userType === 'master' && (
                <>
                  <button
                    onClick={() => {
                      setView('usuariosAdmin');
                      setIsProfileMenuOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    Usuarios
                  </button>
                  <button
                    onClick={() => {
                      setView('orderDashboard');
                      setIsProfileMenuOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    Pedidos
                  </button>
                </>
              )}
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  setIsProfileMenuOpen(false);
                  setView('all');
                }}
                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
              >
                Cerrar Sesión
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Buscador y menú hamburguesa en móvil */}
      <div className="block md:hidden mt-3">
        <div className="flex items-center w-full max-w-lg mx-auto gap-2">
          {/* CategoryFilter hamburguesa a la izquierda */}
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={category => {
              setSelectedCategory(category);
              setCurrentPage(1);
              setSearchTerm('');
              setView('all');
            }}
            view={view}
            onViewChange={v => {
              setView(v);
              setCurrentPage(1);
              setSelectedCategory('all');
            }}
          />
          {/* Buscador */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Buscar productos..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') setSearchTerm(inputValue);
              }}
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button
              type="button"
              onClick={() => setSearchTerm(inputValue)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-green-500 bg-gray-200 rounded-full p-2"
              aria-label="Buscar"
            >
              <Search className="w-5 h-5" />
            </button>
            {inputValue && (
              <button
                type="button"
                onClick={() => { setInputValue(''); setSearchTerm(''); }}
                className="absolute right-14 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-green-500"
                aria-label="Limpiar búsqueda"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </div>
      {/* Fin móvil */}
      {/* Desktop: CategoryFilter debajo del header principal */}
      <div className="hidden md:block">
        <CategoryFilter className="fixed overflow-x-auto w-full bg-stone-800 rounded-md shadow px-2 py-2"
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={category => {
            setSelectedCategory(category);
            setCurrentPage(1);
            setSearchTerm('');
            setView('all');
          }}
          view={view}
          onViewChange={v => {
            setView(v);
            setCurrentPage(1);
            setSelectedCategory('all');
          }}
        />
      </div>
    </div>
  </header>
      
      {/* Vistas: registro, admin, perfil o catálogo */}
      {view === 'resetPassword' ? (
        <ResetPasswordPage onComplete={() => setView('all')} />
      ) : view === 'register' ? (
        <RegisterPage
          onCancel={() => setView('all')}
          onRegistered={() => setView('all')}
          onRegister={handleRegister}
        />
      ) : view === 'profile' ? (
        <ProfileEditor 
          user={user}
          onCancel={() => setView('all')}
          onSave={() => setView('all')}
        />
      ) : view === 'usuariosAdmin' && userType === 'master' ? (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <UsuariosAdmin />
          <button
            className="mt-4 px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-600"
            onClick={() => setView('all')}
          >
            Volver al catálogo
          </button>
        </div>
      ) : view === 'orderDashboard' && userType === 'master' ? (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <OrderDashboard user={user} userType={userType} />
          <button
            className="mt-4 px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-600"
            onClick={() => setView('all')}
          >
            Volver al catálogo
          </button>
        </div>
      ) : view === 'confirmOrder' ? (
        <div className="max-w-7xl mx-auto px-4 py-6">
          <ConfirmOrder
            items={cartItems}
            total={cartItems.reduce((s,i)=>s + (i.price * i.quantity || 0), 0)}
            user={user}
            onCancel={() => setView('all')}
            onConfirm={handleConfirmOrder}
          />
          <button
            className="mt-4 px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-600"
            onClick={() => setView('all')}
          >
            Volver al catálogo
          </button>
        </div>
      ) : (
        <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Carrusel de imágenes solo si showCarousel es true */}
        {showCarousel && (
          <div className="mb-6 w-full bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center relative" style={{ minHeight: '160px' }}>
            <button
              onClick={handlePrev}
              aria-label="Anterior"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-transparent text-white text-3xl px-3 py-1 rounded-full hover:bg-white/20 transition"
              style={{ backdropFilter: 'blur(2px)' }}
            >
              &#60;
            </button>
            <img
              src={carouselImages[carouselIndex]}
              alt={`Carrusel ${carouselIndex + 1}`}
              className="w-full max-w-sm md:max-w-md object-cover snap-center transition-all duration-700 mx-auto"
            />
            <button
              onClick={handleNext}
              aria-label="Siguiente"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-transparent text-white text-3xl px-3 py-1 rounded-full hover:bg-white/20 transition"
              style={{ backdropFilter: 'blur(2px)' }}
            >
              &#62;
            </button>
          </div>
        )}
        {/* Fin Carrusel */}
        
        {/* Breadcrumbs: solo si hay filtro de categoría o búsqueda activa o vista distinta de 'all' */}
      {(selectedCategory !== 'all' || searchTerm || view !== 'all') && (
        <nav className="text-sm text-gray-600 mb-4 flex flex-wrap items-center gap-2" aria-label="Breadcrumb">
          <span className="font-semibold text-gray-800">Inicio</span>
          {selectedCategory !== 'all' && (
            <>
              <span className="mx-1">/</span>
              <span className="font-semibold text-emerald-600">
                {categories.find(cat => cat.id === selectedCategory)?.nombre || 'Categoría'}
              </span>
            </>
          )}
          {searchTerm && (
            <>
              <span className="mx-1">/</span>
              <span className="font-semibold text-red-600">Búsqueda: "{searchTerm}"</span>
            </>
          )}
          {view !== 'all' && (
            <>
              <span className="mx-1">/</span>
              <span className="font-semibold text-green-600">
                {view === 'recentlySold' ? 'Más recientes' : view === 'bestSellers' ? 'Más buscados' : view}
              </span>
            </>
          )}
        </nav>
      )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {paginatedProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              user={user}
              onOrder={handleOrder}
              onAddToCart={() => handleAddToCart(product)}
              onImageClick={() => openImageModal(product.imagenes[0]?.url)}
              userType={userType}
            />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No se encontraron productos que coincidan con tu búsqueda.</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-2 py-4">
          <div>
            <label className="mr-2 text-gray-700">Productos por página:</label>
            <select
              value={pageSize}
              onChange={e => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
              className="rounded px-2 py-1"
            >
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() =>{
                setCurrentPage(p => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'auto' });
              }}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded bg-gray-200 disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="text-white">{currentPage} / {Math.ceil(filteredProducts.length / pageSize)}</span>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'auto' });
                setCurrentPage(p => Math.min(Math.ceil(filteredProducts.length / pageSize), p + 1));
              }}
              disabled={currentPage === Math.ceil(filteredProducts.length / pageSize)}
              className="px-3 py-1 rounded bg-gray-200 disabled:opacity-50"
            >
              Siguiente
            </button>
          </div>
        </div>
      </main>
      )}
      {/* Footer fijo solo si no hay resultados */}
      {view !== 'usuariosAdmin' && filteredProducts.length === 0 && (
        <footer className="bg-stone-800 shadow-sm border-t-4 border-green-500 fixed bottom-0 left-0 w-full z-10">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <p className="text-l font-bold text-white"><span className='text-gray-400'>Desarrollado por:</span> <a href='mailto:vassitemasconsultores@gmail.com'>VAS Sistemas & Consultores</a></p>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <p className="text-l font-bold text-white">
                © {new Date().getFullYear()} Todos los derechos reservados.
              </p>
            </div>
          </div>
        </footer>
      )}
      {/* Footer normal en el resto de los casos */}
      {view !== 'usuariosAdmin' && filteredProducts.length > 0 && (
        <footer className="bg-stone-800 shadow-sm border-t-4 border-green-500">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <p className="text-l font-bold text-white"><span className='text-gray-400'>Desarrollado por:</span> <a href='mailto:vassitemasconsultores@gmail.com'>VAS Sistemas & Consultores</a></p>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <p className="text-l font-bold text-white">
                © {new Date().getFullYear()} Todos los derechos reservados.
              </p>
            </div>
          </div>
        </footer>
      )}
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemove={handleRemoveFromCart}
        onCheckout={() => { setIsCartOpen(false); setView('confirmOrder'); }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
  openRegisterPage={() => { setIsAuthOpen(false); setView('register'); }}
      />

      <ImageModal
        isOpen={isImageModalOpen}
        onClose={closeImageModal}
        imageSrc={selectedImage}
      />
      <Toaster position="bottom-center" reverseOrder={false} />

      {/* Botón flotante de carrito para móvil */}
      <div className="fixed bottom-6 right-6 z-40 md:hidden">
        <button
          onClick={() => setIsCartOpen(true)}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-full shadow-lg"
          aria-label="Abrir carrito"
        >
          <ShoppingCart className="w-5 h-5" />
          <span className={"font-medium "+(cartBump? 'animate-badge-bump':'')}>{cartItems.reduce((s,i)=>s+i.quantity,0)}</span>
        </button>
      </div>
    </div>
  );
}

export default App;
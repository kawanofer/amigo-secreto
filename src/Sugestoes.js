import React, { useCallback, useEffect, useState, useMemo, useRef } from 'react'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { isEmpty, toUpper, trim, snakeCase } from 'lodash'
import { toast } from 'react-toastify'
import { useForm } from 'react-hook-form'

import { initializeApp } from 'firebase/app'
import {
  getFirestore,
  doc,
  collection,
  setDoc,
  getDocs,
} from 'firebase/firestore'

const ROOT_COLLECTION = 'sugestoes'

const NAMES = [
  'Bianca C. K. Hoffmann',
  'Cristiane Kawano',
  'Daniela Stoebel',
  'Davi Toshio',
  'Fernando Kawano',
  'Glaucio Pereira',
  'Glaucio Filho',
  'Glauco Perreira Jr',
  'João Azuir',
  'João Henrique',
  'Jorge Kawano',
  'Juliano Hoffmann',
  'Leonardo Pereira',
  'Luana Pereira',
  'Marina C. Hoffmann',
  'Myrian T. Pereira',
  'Rafael S. Pereira ',
  'Rafaela C. Hoffmann',
  'Sandra Burkinski',
  'Selma Camargo',
  'Sérgio Stebel',
  'Sirlei Kawano',
  'Teresa Stebel',
  'Tia Gege',
  'Vanessa Stebel',
]

const toUpperSnakeCase = (string) => toUpper(snakeCase(trim(string)))

const Sugestoes = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const sectionRefs = useRef({})

  // Firebase configuration (replace with your own config)
  const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGE_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID,
  }

  // Initialize Firebase
  const db = useMemo(() => {
    const app = initializeApp(firebaseConfig)
    return getFirestore(app)
  }, [])

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm()

  useEffect(() => {
    // Add a scroll event listener to track when the user scrolls
    const handleScroll = () => {
      // Show the button when the user scrolls down, hide it when at the top
      setIsVisible(window.scrollY > 100)
    }

    window.addEventListener('scroll', handleScroll)

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const scrollToTop = () => {
    // Smoothly scroll to the top of the page
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  const FetchDataFromFirestore = useCallback(async () => {
    try {
      const sugestoesCollection = collection(db, ROOT_COLLECTION)
      const querySnapshot = await getDocs(sugestoesCollection)

      const fetchedData = []
      querySnapshot.forEach((doc) => {
        fetchedData.push({ name: doc.id, ...doc.data() })
      })

      setSuggestions(fetchedData)
    } catch (error) {
      console.error('Error fetching data from Firebase:', error)
      toast.error('Não foi possível carregar as sugestões salvas.')
    }
  }, [setSuggestions, db])

  useEffect(() => {
    NAMES.forEach((item) => {
      sectionRefs.current[toUpperSnakeCase(item)] = React.createRef()
    })
  }, [])

  useEffect(() => {
    FetchDataFromFirestore()
  }, [FetchDataFromFirestore])

  useEffect(() => {
    if (!isEmpty(suggestions)) {
      suggestions.forEach((item) => {
        setValue(item.name, item.value)
      })
    }
  }, [suggestions, setValue])

  const answeredNames = useMemo(
    () =>
      new Set(
        suggestions.filter((item) => item.value).map((item) => item.name),
      ),
    [suggestions],
  )

  const onSubmit = (upperSnakeCaseName) => async (data) => {
    const value = data[upperSnakeCaseName]
    if (!value?.trim()) {
      setError(upperSnakeCaseName, {
        type: 'required',
        message: 'Escreva uma sugestão antes de salvar.',
      })
      return
    }
    clearErrors(upperSnakeCaseName)

    const saved = await SaveToFirebase(upperSnakeCaseName, value)
    if (saved) {
      toast.success('Dados salvos com sucesso.')
      FetchDataFromFirestore()
    }
  }

  const handleLinkClick = (refName) => {
    sectionRefs.current[refName].current?.scrollIntoView({ behavior: 'smooth' })
  }

  const SaveToFirebase = async (docName, value) => {
    try {
      const collectionRef = collection(db, ROOT_COLLECTION)
      const specificDocRef = doc(collectionRef, docName)
      await setDoc(specificDocRef, { value })
      return true
    } catch (error) {
      console.error('Error saving data to Firebase:', error)
      toast.error(`Erro ao salvar dado do ${docName}.`)
      return false
    }
  }

  const renderSideMenu = () => {
    return (
      <ul>
        {NAMES.map((name) => {
          const upperSnakeCaseName = toUpperSnakeCase(name)
          return (
            <li key={name}>
              <a
                href={`#${upperSnakeCaseName}`}
                onClick={() => handleLinkClick(upperSnakeCaseName)}>
                {answeredNames.has(upperSnakeCaseName) ?
                  <span className='answered'>
                    <FontAwesomeIcon icon={faCircleCheck} color='var(--gold)' />{' '}
                    {name}
                  </span>
                : <span>{name}</span>}
              </a>
            </li>
          )
        })}
      </ul>
    )
  }

  const renderHeader = () => {
    return (
      <div className='brand'>
        <h1>Amigo secreto</h1>
        <p className='brand-sub'>Edição de Natal de 2026</p>
        <p className='gift-note'>Valor do presente entre R$ 100,00</p>
      </div>
    )
  }

  const renderGiftForm = () => {
    return NAMES.map((name) => {
      const upperSnakeCaseName = toUpperSnakeCase(name)
      return (
        <section
          id={upperSnakeCaseName}
          key={name}
          ref={sectionRefs.current[upperSnakeCaseName]}>
          <h2>{name}</h2>
          <form onSubmit={handleSubmit(onSubmit(upperSnakeCaseName))}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <textarea
                placeholder='Digite aqui sua sugestão de presente'
                {...register(upperSnakeCaseName)}
              />
              {errors[upperSnakeCaseName] && (
                <p className='field-error'>
                  {errors[upperSnakeCaseName].message}
                </p>
              )}
              <input type='submit' value='Salvar' />
            </div>
          </form>
        </section>
      )
    })
  }

  return (
    <div className='container'>
      <div className='header'>{renderSideMenu()}</div>
      <div className='main'>
        {renderHeader()}
        {renderGiftForm()}
      </div>
      <button
        className={`scroll-to-top-button ${isVisible ? 'visible' : ''}`}
        onClick={scrollToTop}>
        <span>↑</span>
      </button>
    </div>
  )
}

export default Sugestoes

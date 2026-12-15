import React, { useCallback, useEffect, useState, useMemo, useRef } from 'react'
import { faCircleCheck } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { isEmpty, toUpper, trim, snakeCase } from 'lodash'
import { toast } from 'react-toastify'
import { useForm } from 'react-hook-form'

import { doc, collection, setDoc, getDocs } from 'firebase/firestore'

import { db } from './firebase'
import { NAMES } from './constants'

const ROOT_COLLECTION = 'sugestoes'

const toUpperSnakeCase = (string) => toUpper(snakeCase(trim(string)))

const Sugestoes = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const sectionRefs = useRef({})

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
        <p className='gift-note'>Valor do presente R$ 100,00</p>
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

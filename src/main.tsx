import ReactDOM from 'react-dom/client'
import TagManager from 'react-gtm-module'
import App from './App.tsx'
import './index.css'
import { Provider } from 'react-redux'
import { Store } from './store/index.ts'
import { ApolloProvider } from '@apollo/client'
import client from './data/client.ts'
import { HelmetProvider } from 'react-helmet-async'

const tagManagerArgs = import.meta.env.VITE_GTM_ID
    ? {
          gtmId: import.meta.env.VITE_GTM_ID,
      }
    : null

tagManagerArgs && TagManager.initialize(tagManagerArgs)

ReactDOM.createRoot(document.getElementById('root')!).render(
    <Provider store={Store}>
        <ApolloProvider client={client}>
            <HelmetProvider>
                <App />
            </HelmetProvider>
        </ApolloProvider>
    </Provider>,
)

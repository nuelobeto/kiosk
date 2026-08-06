export const GET_SHOP = /* GraphQL */ `
  query GetShop {
    shop {
      name
      description
      privacyPolicy {
        title
        url
      }
      refundPolicy {
        title
        url
      }
      termsOfService {
        title
        url
      }
      shippingPolicy {
        title
        url
      }
    }
  }
`

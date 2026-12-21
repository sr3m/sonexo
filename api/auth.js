import {identityCallback} from '../server/profiles.js';
import {withMobileSignIn} from '../server/mobile-signin.js';
export default withMobileSignIn(identityCallback());

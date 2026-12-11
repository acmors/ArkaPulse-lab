package arkapulse.core.dto.auth;

import arkapulse.core.dto.customer.ResponseCustomer;

public record LoginResponse(
        String token, ResponseCustomer responseCustomer
) {
}

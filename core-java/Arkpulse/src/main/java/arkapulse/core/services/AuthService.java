package arkapulse.core.services;

import arkapulse.core.dto.auth.LoginRequest;
import arkapulse.core.dto.auth.LoginResponse;
import arkapulse.core.dto.customer.ResponseCustomer;
import arkapulse.core.entities.Customer;
import arkapulse.core.exceptions.BusinessException;
import arkapulse.core.exceptions.ResourceNotFoundException;
import arkapulse.core.repositories.CustomerRepository;
import arkapulse.core.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    public final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(CustomerRepository customerRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest loginRequest) {
        Customer customer = customerRepository.findCustomerByEmail(loginRequest.email())
                .orElseThrow(() -> new ResourceNotFoundException("Cliente com Email: " + loginRequest.email() + "não encontrado"));

        if(!passwordEncoder.matches(loginRequest.password(), customer.getPassword())) {
            throw new BusinessException("Senha incorreta");
        }

        String token = jwtService.generateToken(customer);
        ResponseCustomer response = new ResponseCustomer(
                customer.getId(),
                customer.getName(),
                customer.getEmail(),
                customer.isVerified(),
                customer.getRiskProfile(),
                customer.getCreatedAt()
        );

        return  new LoginResponse(token, response);
    }
}

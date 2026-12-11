package arkapulse.core.controller;

import arkapulse.core.dto.goal.CreateGoalDTO;
import arkapulse.core.dto.goal.ResponseGoal;
import arkapulse.core.entities.enums.GoalStatus;
import arkapulse.core.entities.enums.GoalType;
import arkapulse.core.services.GoalService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/goal")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @PostMapping
    public ResponseEntity<ResponseGoal> createGoal(@RequestBody CreateGoalDTO create){
        return  ResponseEntity.status(HttpStatus.CREATED).body(goalService.createGoal(create));
    }

    @GetMapping
    public ResponseEntity<List<ResponseGoal>> listMyGoals(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false)GoalStatus status,
            @RequestParam(required = false) GoalType type
    ){
        Long customerId = jwt.getClaim("customerId");
        return ResponseEntity.ok(goalService.findGoalsByFilters(customerId, status, type));
    }
}

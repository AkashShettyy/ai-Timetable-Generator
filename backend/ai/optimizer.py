import random
import numpy as np
from typing import List, Dict, Tuple
from models.models import Course, Faculty, Room, TimeSlot, TimetableEntry

class GeneticAlgorithmOptimizer:
    def __init__(self, courses, faculty, rooms, time_slots, population_size=50, generations=100):
        self.courses = courses
        self.faculty = faculty
        self.rooms = rooms
        self.time_slots = time_slots
        self.population_size = population_size
        self.generations = generations
        
    def create_individual(self) -> List[Dict]:
        """Create a random timetable individual"""
        individual = []
        for course in self.courses:
            # Select random faculty with matching specialization
            eligible_faculty = [f for f in self.faculty if course.department in f.specializations]
            if not eligible_faculty:
                eligible_faculty = self.faculty
            
            faculty = random.choice(eligible_faculty)
            
            # Select appropriate room type
            room_type = 'lab' if course.course_type == 'practical' else 'classroom'
            eligible_rooms = [r for r in self.rooms if r.room_type == room_type]
            if not eligible_rooms:
                eligible_rooms = self.rooms
            
            room = random.choice(eligible_rooms)
            time_slot = random.choice(self.time_slots)
            
            individual.append({
                'course': course,
                'faculty': faculty,
                'room': room,
                'time_slot': time_slot,
                'batch_size': random.randint(20, min(60, room.capacity))
            })
        
        return individual
    
    def calculate_fitness(self, individual: List[Dict]) -> float:
        """Calculate fitness score for an individual"""
        score = 100.0
        conflicts = self.detect_conflicts(individual)
        
        # Penalize conflicts
        score -= len(conflicts['faculty_conflicts']) * 20
        score -= len(conflicts['room_conflicts']) * 15
        score -= len(conflicts['capacity_violations']) * 10
        
        # Reward good distribution
        faculty_load = {}
        for entry in individual:
            faculty_id = entry['faculty'].id
            faculty_load[faculty_id] = faculty_load.get(faculty_id, 0) + entry['course'].credits
        
        # Penalize uneven faculty load distribution
        if faculty_load:
            load_variance = np.var(list(faculty_load.values()))
            score -= load_variance * 2
        
        return max(0, score)
    
    def detect_conflicts(self, individual: List[Dict]) -> Dict:
        """Detect scheduling conflicts in an individual"""
        conflicts = {
            'faculty_conflicts': [],
            'room_conflicts': [],
            'capacity_violations': []
        }
        
        # Check faculty double booking
        faculty_schedule = {}
        room_schedule = {}
        
        for i, entry in enumerate(individual):
            time_key = f"{entry['time_slot'].day}_{entry['time_slot'].start_time}"
            
            # Faculty conflicts
            faculty_id = entry['faculty'].id
            if faculty_id not in faculty_schedule:
                faculty_schedule[faculty_id] = {}
            
            if time_key in faculty_schedule[faculty_id]:
                conflicts['faculty_conflicts'].append((i, faculty_schedule[faculty_id][time_key]))
            else:
                faculty_schedule[faculty_id][time_key] = i
            
            # Room conflicts
            room_id = entry['room'].id
            if room_id not in room_schedule:
                room_schedule[room_id] = {}
            
            if time_key in room_schedule[room_id]:
                conflicts['room_conflicts'].append((i, room_schedule[room_id][time_key]))
            else:
                room_schedule[room_id][time_key] = i
            
            # Capacity violations
            if entry['batch_size'] > entry['room'].capacity:
                conflicts['capacity_violations'].append(i)
        
        return conflicts
    
    def crossover(self, parent1: List[Dict], parent2: List[Dict]) -> Tuple[List[Dict], List[Dict]]:
        """Perform crossover between two parents"""
        crossover_point = random.randint(1, len(parent1) - 1)
        
        child1 = parent1[:crossover_point] + parent2[crossover_point:]
        child2 = parent2[:crossover_point] + parent1[crossover_point:]
        
        return child1, child2
    
    def mutate(self, individual: List[Dict], mutation_rate: float = 0.1):
        """Mutate an individual"""
        for i, entry in enumerate(individual):
            if random.random() < mutation_rate:
                # Randomly change one aspect
                mutation_type = random.choice(['faculty', 'room', 'time_slot'])
                
                if mutation_type == 'faculty':
                    eligible_faculty = [f for f in self.faculty if entry['course'].department in f.specializations]
                    if eligible_faculty:
                        individual[i]['faculty'] = random.choice(eligible_faculty)
                
                elif mutation_type == 'room':
                    room_type = 'lab' if entry['course'].course_type == 'practical' else 'classroom'
                    eligible_rooms = [r for r in self.rooms if r.room_type == room_type]
                    if eligible_rooms:
                        individual[i]['room'] = random.choice(eligible_rooms)
                
                elif mutation_type == 'time_slot':
                    individual[i]['time_slot'] = random.choice(self.time_slots)
    
    def optimize(self) -> Tuple[List[Dict], float]:
        """Run genetic algorithm optimization"""
        # Initialize population
        population = [self.create_individual() for _ in range(self.population_size)]
        
        best_individual = None
        best_fitness = -1
        
        for generation in range(self.generations):
            # Calculate fitness for all individuals
            fitness_scores = [self.calculate_fitness(ind) for ind in population]
            
            # Track best individual
            max_fitness_idx = np.argmax(fitness_scores)
            if fitness_scores[max_fitness_idx] > best_fitness:
                best_fitness = fitness_scores[max_fitness_idx]
                best_individual = population[max_fitness_idx].copy()
            
            # Selection (tournament selection)
            new_population = []
            for _ in range(self.population_size // 2):
                # Select parents
                parent1 = self.tournament_selection(population, fitness_scores)
                parent2 = self.tournament_selection(population, fitness_scores)
                
                # Crossover
                child1, child2 = self.crossover(parent1, parent2)
                
                # Mutation
                self.mutate(child1)
                self.mutate(child2)
                
                new_population.extend([child1, child2])
            
            population = new_population
            
            # Early stopping if perfect solution found
            if best_fitness >= 99:
                break
        
        return best_individual, best_fitness
    
    def tournament_selection(self, population: List, fitness_scores: List, tournament_size: int = 3):
        """Tournament selection for genetic algorithm"""
        tournament_indices = random.sample(range(len(population)), tournament_size)
        tournament_fitness = [fitness_scores[i] for i in tournament_indices]
        winner_idx = tournament_indices[np.argmax(tournament_fitness)]
        return population[winner_idx]
def load_terms(path):
    terms = [line.strip() for line in path.read_text().splitlines()]
    return [term for term in terms if term and not term.startswith("#")]
